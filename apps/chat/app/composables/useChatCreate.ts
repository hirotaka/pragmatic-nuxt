function matchesQuestion(question: ChatUIMessage | undefined, parts: ChatUIMessage['parts']) {
  return question?.role === 'user' && question.parts.length === parts.length && parts.every((part, index) => {
    const saved = question.parts[index]
    if (part.type === 'text') return saved?.type === 'text' && saved.text === part.text
    return part.type === 'file' && saved?.type === 'file' && saved.url === part.url && saved.mediaType === part.mediaType
  })
}

export function useChatCreate() {
  let unconfirmedId: string | undefined

  async function persist(id: string, parts: ChatUIMessage['parts'], signal: AbortSignal) {
    // After losing both the POST and its confirmation, read before attempting another write.
    if (unconfirmedId === id) {
      try {
        return await fetchChatMessages(id, signal)
      } catch (error) {
        if (!(error instanceof Error && 'statusCode' in error && error.statusCode === 404)) throw error
      }
    }
    signal.throwIfAborted()
    unconfirmedId = id
    try {
      await $fetch('/api/chats', {
        method: 'POST', signal,
        body: { id, message: { role: 'user', parts } }
      })
    } catch {
      signal.throwIfAborted()
      return fetchChatMessages(id, signal)
    }
  }

  async function saveQuestion(id: string, parts: ChatUIMessage['parts'], signal: AbortSignal) {
    const saved = await persist(id, parts, signal)
    signal.throwIfAborted()
    unconfirmedId = undefined
    return { saved, matches: !saved || matchesQuestion(saved[0], parts) }
  }

  return { saveQuestion, isUnconfirmed: (id: string) => unconfirmedId === id }
}
