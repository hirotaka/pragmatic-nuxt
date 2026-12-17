export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 404, statusMessage: 'Chat not found' })
  const { title, messages } = await getOwnedChat(id, await chatOwnerId(session))
  return { id, title, messages }
})
