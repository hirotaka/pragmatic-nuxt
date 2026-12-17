const chatListKey = 'chats'

export function useChatList() {
  return useFetch('/api/chats', {
    key: chatListKey,
    transform: data => data.map(chat => ({
      id: chat.id,
      label: chat.title || 'Untitled',
      createdAt: chat.createdAt
    }))
  })
}

export function refreshChatList() {
  return refreshNuxtData(chatListKey)
}
