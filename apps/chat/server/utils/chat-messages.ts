import type { UserSession } from '#auth-utils'
import { safeValidateUIMessages } from 'ai'
import { chatRepository } from '#server/repository/chatRepository'
import { userRepository } from '#server/repository/userRepository'
import { z } from 'zod'

export const chatQuestion = z.object({
  role: z.literal('user'),
  parts: z.array(z.discriminatedUnion('type', [
    z.object({ type: z.literal('text'), text: z.string() }),
    z.object({ type: z.literal('file'), mediaType: z.string().min(1), url: z.string().min(1) })
  ])).refine(parts => parts.some(part => part.type === 'text' && part.text.trim()))
})

export async function chatOwnerId(session: UserSession) {
  if (session.user) return session.user.id
  // Older accounts reused the guest session ID. Never treat those accounts as guests.
  return await userRepository.exists(session.id) ? `guest:${session.id}` : session.id
}

export async function getOwnedChat(id: string, userId: string) {
  const chat = await chatRepository.findWithMessages(id, userId)
  if (!chat) throw createError({ statusCode: 404, statusMessage: 'Chat not found' })

  const result = await safeValidateUIMessages<ChatUIMessage>({
    messages: chat.messages,
    tools: chatTools,
    dataSchemas: { 'reply-limit': z.literal('length') }
  })
  if (!result.success) {
    throw createError({ statusCode: 500, statusMessage: 'Could not read the saved messages' })
  }
  const messages = result.data.map(({ id, role, parts }) => {
    if (!parts.every(isSavedPart)) {
      throw createError({ statusCode: 500, statusMessage: 'Incomplete saved tool input' })
    }
    return { id, role, parts }
  })
  return { ...chat, messages }
}
