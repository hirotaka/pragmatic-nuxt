export function chatUrl(id: string) {
  return `/api/chats/${id}` as const
}

export function useChat(id: string, immediate = true) {
  return useFetch(chatUrl(id), {
    cache: 'no-store',
    immediate,
    transform: history => history.messages
  })
}

// Recovery needs a fresh read, independent of the page's AsyncData.
export async function fetchChatMessages(id: string, signal: AbortSignal): Promise<ChatUIMessage[]> {
  const history = await $fetch(chatUrl(id), { cache: 'no-store', signal })
  return history.messages
}
