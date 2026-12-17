import { blob } from 'hub:blob'
import { chatRepository } from '#server/repository/chatRepository'
import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)

  const { pathname } = await getValidatedRouterParams(event, z.object({
    pathname: z.string().min(1)
  }).parse)

  if (!getOwnedAttachmentPath(pathname, user.id)) {
    throw createError({
      statusCode: 403,
      statusMessage: 'You do not have permission to delete this file'
    })
  }

  // A create response can be lost after the message has already been saved.
  const chatId = pathname.split('/')[1]!
  const chat = await chatRepository.findAttachmentReferences(chatId, user.id)
  const attached = chat?.messages.some(({ parts }) => Array.isArray(parts) && parts.some(part =>
    part?.type === 'file' && typeof part.url === 'string'
    && getChatAttachmentPath(part.url, user.id, chatId) === pathname
  ))
  if (attached) throw createError({ statusCode: 409, statusMessage: 'Attachment already sent' })

  await blob.del(pathname)
  if (await blob.get(pathname)) {
    throw createError({ statusCode: 500, statusMessage: 'Attachment could not be deleted' })
  }
  return sendNoContent(event)
})
