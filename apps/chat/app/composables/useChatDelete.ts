export function useChatDelete() {
  return (id: string) => $fetch(chatUrl(id), { method: 'DELETE' })
}
