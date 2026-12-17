import { convertToModelMessages, createUIMessageStream, createUIMessageStreamResponse, smoothStream, stepCountIs, streamText } from 'ai'
import { z } from 'zod'
import { chatRepository } from '#server/repository/chatRepository'

const replyModel = z.enum(chatModels.map(model => model.value))
const maxReplySteps = 5

// Process-local only. Do not hold a database transaction open during generation.
const generating = new Set<string>()

defineRouteMeta({
  openAPI: {
    description: 'Chat with AI.',
    tags: ['ai']
  }
})

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)

  const { id } = await getValidatedRouterParams(event, z.object({
    id: z.string()
  }).parse)

  const { model, message } = await readValidatedBody(event, z.strictObject({
    model: replyModel,
    message: chatQuestion.extend({ id: z.string().min(1) })
  }).parse)

  // A reply can finish while the request is reading the previous, unanswered snapshot.
  const wasGenerating = generating.has(id)
  const chat = await getOwnedChat(id, await chatOwnerId(session))
  if (wasGenerating || generating.has(id)) {
    throw createError({ statusCode: 409, statusMessage: 'A reply is already in progress in this chat. Wait for it to finish, then reopen the chat.' })
  }
  if (needsDevGatewayKey()) {
    throw createError({ statusCode: 503, statusMessage: 'AI replies are not configured' })
  }
  const last = chat.messages.at(-1)
  const savedQuestion = last?.role === 'user' && last.id === message.id
  if (!savedQuestion && chat.messages.some(previous => previous.id === message.id)) {
    throw createError({ statusCode: 409, statusMessage: 'This question is no longer pending' })
  }
  // Initial generation and retries use the question that was already saved.
  const messages: ChatUIMessage[] = savedQuestion ? chat.messages : [...chat.messages, message]

  if (event.node.res.destroyed) return
  const abort = new AbortController()
  generating.add(id)
  // The handler returns before the stream ends. Also release on setup errors and disconnects.
  event.node.res.once('close', () => {
    generating.delete(id)
    if (!event.node.res.writableFinished) abort.abort()
  })

  const withAttachments = await resolveChatAttachments(messages, id, session.user?.id, abort.signal)
  abort.signal.throwIfAborted()
  const modelMessages = await convertToModelMessages<ChatUIMessage>(withAttachments, { tools: chatTools })

  abort.signal.throwIfAborted()
  if (!savedQuestion && !await chatRepository.appendMessage(id, chat.userId, message)) {
    throw createError({ statusCode: 409, statusMessage: 'Question already exists or chat has changed' })
  }

  let titleUpdated = false
  if (!chat.title) {
    try {
      const first = messages.find(message => message.role === 'user')
      const title = first && await generateChatTitle(model, first, abort.signal)
      if (title) {
        await chatRepository.updateTitle(id, chat.userId, title)
        titleUpdated = true
      }
    } catch {
      abort.signal.throwIfAborted()
      // Keep the saved question answerable. A later turn can still name the chat.
      console.warn('Could not generate or save the chat title.')
    }
  }

  abort.signal.throwIfAborted()
  const stream = createUIMessageStream<ChatUIMessage>({
    originalMessages: messages,
    execute: async ({ writer }) => {
      const result = streamText({
        model,
        system: replySystem,
        messages: modelMessages,
        abortSignal: abort.signal,
        providerOptions: replyProviderOptions[model],
        experimental_include: { requestBody: false },
        // The SDK default logs the provider error, which can include the request body.
        onError: () => console.error('Chat reply generation failed.'),
        stopWhen: stepCountIs(maxReplySteps),
        prepareStep: ({ stepNumber }) => {
          if (stepNumber === maxReplySteps - 1) {
            return { activeTools: [], toolChoice: 'none', system: `${replySystem}\nAnswer now using the results available so far.` }
          }
        },
        experimental_transform: smoothStream({ chunking: 'word' }),
        tools: chatTools
      })

      if (titleUpdated) {
        writer.write({
          type: 'data-chat-title',
          data: { message: 'Title updated' },
          transient: true
        })
      }

      writer.merge(result.toUIMessageStream<ChatUIMessage>({
        sendReasoning: true,
        originalMessages: messages,
        generateMessageId: () => crypto.randomUUID(),
        // onError also redacts individual tool errors. Only the stream knows its outcome.
        onError: () => 'The response did not finish. Please try again.',
        // The outer writer is still open here, even after the model's finish event.
        onFinish: async ({ responseMessage, outcome, isAborted, finishReason }) => {
          if (outcome.status !== 'completed' || abort.signal.aborted || isAborted || !finishReason || finishReason === 'error') return
          const parts = responseMessage.parts.filter(isSavedPart)
          if (finishReason === 'length') {
            const limit = { type: 'data-reply-limit', data: 'length' } as const
            writer.write(limit)
            parts.push(limit)
          }
          try {
            const saved = await chatRepository.appendMessage(id, chat.userId, { id: responseMessage.id, role: 'assistant', parts })
            if (!saved) throw new Error('Chat changed before the reply was saved')
          } catch {
            console.error('Could not save the completed chat reply.')
            writer.write({ type: 'message-metadata', messageMetadata: { unsaved: true } })
          }
        }
      }))
    }
  })

  return createUIMessageStreamResponse({ stream, headers: privateHeaders })
})
