import { blob } from 'hub:blob'

const uploadPath = '/api/upload/'

export function getOwnedAttachmentPath(pathname: string, userId: string, chatId?: string) {
  const [owner, chat, file, extra] = pathname.split('/')
  if (owner !== userId || !chat || !file || extra !== undefined || (chatId && chat !== chatId)) return
  return pathname
}

export function getChatAttachmentPath(url: string, userId: string, chatId: string) {
  if (!url.startsWith(uploadPath)) return
  return getOwnedAttachmentPath(url.slice(uploadPath.length), userId, chatId)
}

export async function resolveChatAttachments(messages: ChatUIMessage[], chatId: string, userId: string | undefined, signal: AbortSignal) {
  // Read one file at a time and share its data only within this generation.
  const files = new Map<string, { mediaType: string, url: string }>()
  const resolved = [...messages]
  for (const [i, message] of messages.entries()) {
    let parts: ChatUIMessage['parts'] | undefined
    for (const [index, part] of message.parts.entries()) {
      if (part.type !== 'file') continue
      signal.throwIfAborted()
      const path = userId && getChatAttachmentPath(part.url, userId, chatId)
      if (!path) throw createError({ statusCode: 400, statusMessage: 'Attachment unavailable' })
      let file = files.get(path)
      if (!file) {
        const stored = await blob.get(path)
        if (!stored) throw createError({ statusCode: 400, statusMessage: 'Attachment unavailable' })
        signal.throwIfAborted()
        const data = Buffer.from(await stored.arrayBuffer()).toString('base64')
        file = { mediaType: stored.type, url: `data:${stored.type};base64,${data}` }
        files.set(path, file)
      }
      parts ??= [...message.parts]
      parts[index] = { ...part, ...file }
    }
    if (parts) resolved[i] = { ...message, parts }
  }
  return resolved
}
