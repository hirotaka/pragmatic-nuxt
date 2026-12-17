import { userRepository } from '#server/repository/userRepository'
import { chatRepository } from '#server/repository/chatRepository'

const github = defineOAuthGitHubEventHandler({
  async onSuccess(event, { user: ghUser }) {
    const session = await getUserSession(event)

    const user = await userRepository.findOrCreate({
      name: ghUser.name || '',
      email: ghUser.email || '',
      avatar: ghUser.avatar_url || '',
      username: ghUser.login,
      provider: 'github',
      providerId: ghUser.id.toString()
    })
    if (!session.user) await chatRepository.transferFromGuest(await chatOwnerId(session), user.id)
    await replaceUserSession(event, { user: sessionUser(user) })

    return sendRedirect(event, '/')
  },
  onError(event) {
    console.error('GitHub OAuth failed.')
    return sendRedirect(event, '/')
  }
})

export default defineEventHandler(async (event) => {
  try {
    return await github(event)
  } catch (error) {
    // Token exchange and profile fetch failures can bypass the OAuth onError hook.
    console.error('GitHub OAuth failed.')
    // Nuxt uses the original URL in error pages and request logs. Omit the callback query.
    event.node.req.originalUrl = getRequestURL(event).pathname
    const status = error instanceof Error && 'statusCode' in error ? error.statusCode : undefined
    throw createError({
      statusCode: typeof status === 'number' && status >= 400 && status < 600 ? status : 500,
      statusMessage: 'GitHub sign-in failed'
    })
  }
})
