import { blob } from 'hub:blob'
import { chatRepository } from '#server/repository/chatRepository'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  const id = getRouterParam(event, 'id')
  const userId = await chatOwnerId(session)
  if (!id || !await chatRepository.findByOwner(id, userId)) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Chat not found'
    })
  }

  const prefix = `${userId}/${id}/`
  const { blobs } = await blob.list({ prefix })
  if (blobs.length) {
    await blob.del(blobs.map(file => file.pathname))
    // The local fs driver can resolve even when an unlink fails.
    const remaining = await blob.list({ prefix, limit: 1 })
    if (remaining.blobs.length) {
      throw createError({ statusCode: 500, statusMessage: 'Chat attachments could not be deleted' })
    }
  }

  await chatRepository.deleteByOwner(id, userId)
  return sendNoContent(event)
})
