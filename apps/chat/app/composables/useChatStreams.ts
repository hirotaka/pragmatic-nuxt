import { Chat } from '@ai-sdk/vue'
import type { FileUIPart } from 'ai'
import { DefaultChatTransport } from 'ai'
import { createContext } from 'reka-ui'
import { toast } from 'vue-sonner'

type Conversation = Chat<ChatUIMessage>

const incompleteReply = 'The response did not finish. Please try again.'
class ChatRequestError extends Error {}

// The default transport uses the entire non-2xx response body as the error message.
async function fetchReply(input: RequestInfo | URL, init?: RequestInit) {
  const response = await fetch(input, init)
  if (response.ok) return response
  if (response.status === 409) {
    throw new ChatRequestError('A reply is already in progress or the chat has changed. Try again to check for a saved reply.')
  }
  if (response.status === 404) throw new ChatRequestError('Chat not found. Check your chat history.')
  throw new ChatRequestError('Could not receive the reply. Please try again.')
}

const [useChatStreams, provideStreams] = createContext<ReturnType<typeof createChatStreams>>('ChatStreams')
export { useChatStreams }

function createChatStreams() {
  const model = useChatModel()
  const { user } = useUserSession()
  const active = new Map<string, Conversation>()
  const starting = new Map<string, Promise<Conversation | null>>()
  let session = new AbortController()

  function clear() {
    session.abort()
    session = new AbortController()
    starting.clear()
    for (const chat of active.values()) void chat.stop()
    active.clear()
  }

  watch(() => user.value?.id, (_, previous) => {
    if (previous) clear()
  })
  onScopeDispose(clear)

  function fromHistory(id: string, messages: ChatUIMessage[]): Conversation {
    const chat = new Chat<ChatUIMessage>({
      id,
      messages,
      transport: new DefaultChatTransport<ChatUIMessage>({
        api: chatUrl(id),
        fetch: fetchReply,
        prepareSendMessagesRequest({ messages, body }) {
          const question = messages.at(-1)
          if (question?.role !== 'user') throw new Error('No question to answer.')
          return { body: { ...body, message: { id: question.id, role: question.role, parts: question.parts } } }
        }
      }),
      onData(part) {
        if (part.type === 'data-chat-title') refreshChatList()
      },
      onFinish({ message, isAbort, isError, finishReason }) {
        const last = chat.lastMessage
        // A clean EOF can still arrive before the server's finish event.
        const incomplete = !finishReason || finishReason === 'error'
        if (incomplete && !isAbort && !isError && active.get(id) === chat) {
          toast.error(incompleteReply, { id: `reply-${id}` })
        }
        if (last?.id !== message.id || last.role !== 'assistant') return
        if (isAbort || isError || incomplete) {
          chat.messages = chat.messages.slice(0, -1)
        } else if (!message.parts.every(isSavedPart)) {
          chat.messages = [...chat.messages.slice(0, -1), { ...message, parts: message.parts.filter(isSavedPart) }]
        }
      },
      onError(error) {
        if (active.get(id) !== chat) return
        const message = error instanceof ChatRequestError ? error.message : incompleteReply
        toast.error(message, { id: `reply-${id}` })
      }
    })
    return chat
  }

  async function useConversation(id: string) {
    const first = starting.get(id)
    // Keep the live instance even if its reply finishes during the access check.
    const ongoing = active.get(id)
    const { data, error, status, refresh } = await useChat(id, !first)
    const chat = shallowRef<Conversation | null>(first ? await first : null)

    if (first && !chat.value) await refresh()
    if (!chat.value && data.value) chat.value = ongoing ?? fromHistory(id, data.value)

    async function retryLoad() {
      await refresh()
      if (data.value) chat.value = active.get(id) ?? fromHistory(id, data.value)
    }

    return { chat, error, status, retryLoad, resumed: !!(first || ongoing) }
  }

  async function generate(chat: Conversation, selectedModel: ChatModelId, message?: { text: string, files: FileUIPart[] }) {
    if (active.has(chat.id)) return
    active.set(chat.id, chat)
    const options = { body: { model: selectedModel } }
    try {
      if (message) await chat.sendMessage(message, options)
      else await chat.regenerate(options)
    } finally {
      if (active.get(chat.id) === chat) active.delete(chat.id)
    }
  }

  async function retry(chat: Conversation, selectedModel: ChatModelId) {
    const { id, lastMessage } = chat
    const question = lastMessage?.metadata?.unsaved ? chat.messages.at(-2) : lastMessage
    if (active.has(id) || question?.role !== 'user') return
    active.set(id, chat)
    toast.dismiss(`reply-${id}`)
    try {
      const saved = await fetchChatMessages(id, session.signal)
      if (active.get(id) !== chat) return
      const sent = saved.some(message => message.id === question.id)
      chat.messages = sent ? saved : [...saved, question]
      chat.clearError()
      // A lost response may already have been saved, or another tab may have moved on.
      if (sent && saved.at(-1)?.id !== question.id) return
    } catch {
      if (active.get(id) === chat) {
        toast.error('Could not check for a saved reply. Nothing was resent.', { id: `reply-${id}` })
      }
      return
    } finally {
      if (active.get(id) === chat) active.delete(id)
    }
    void generate(chat, selectedModel)
  }

  // Share the authorized read with the opening page, including recovery after a lost POST response.
  async function startFirstReply(id: string, selectedModel: ChatModelId, open?: () => Promise<unknown>, saved?: ChatUIMessage[]) {
    const { signal } = session
    const first = (saved ? Promise.resolve(saved) : fetchChatMessages(id, signal))
      .then((messages) => {
        if (signal.aborted || !starting.has(id)) return null
        const chat = fromHistory(id, messages)
        if (chat.messages.length === 1 && chat.lastMessage?.role === 'user') {
          void generate(chat, selectedModel)
        }
        return chat
      })
      .catch(() => {
        if (!signal.aborted && starting.has(id)) toast.error('The chat was saved, but the reply could not start. Reopen the chat to retry.')
        return null
      })
    starting.set(id, first)
    try {
      // A lazy page import can take longer than the history request.
      await Promise.all([first, open?.()])
    } finally {
      starting.delete(id)
    }
  }

  function stop(id: string) {
    starting.delete(id)
    const chat = active.get(id)
    active.delete(id)
    return chat?.stop()
  }

  return {
    model, useConversation, generate, retry, startFirstReply, stop,
    isActive: (id: string) => active.has(id),
    get signal() {
      return session.signal
    }
  }
}

export function provideChatStreams() {
  const streams = createChatStreams()
  provideStreams(streams)
  return streams.stop
}
