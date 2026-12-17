import { chatRepository } from '#server/repository/chatRepository'
import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  const { id, message } = await readValidatedBody(event, z.object({
    id: z.string().min(1),
    message: chatQuestion
  }).parse)

  for (const part of message.parts) {
    if (part.type === 'file' && (!session.user || !getChatAttachmentPath(part.url, session.user.id, id))) {
      throw createError({ statusCode: 400, statusMessage: 'Attachment unavailable' })
    }
  }

  const chat = await chatRepository.createWithQuestion(id, await chatOwnerId(session), message.parts)

  if (!chat) {
    throw createError({ statusCode: 500, statusMessage: 'Failed to create chat' })
  }

  return chat
})
