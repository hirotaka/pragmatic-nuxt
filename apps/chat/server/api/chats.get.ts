import { chatRepository } from '#server/repository/chatRepository'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  return chatRepository.listByOwner(await chatOwnerId(session))
})
