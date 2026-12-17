import { userRepository } from '#server/repository/userRepository'

const DEV_PROVIDER_ID = 'dev-user'

export default defineNitroPlugin((nitroApp) => {
  if (!import.meta.dev) return

  const name = process.env.NUXT_DEV_USER_NAME
  const email = process.env.NUXT_DEV_USER_EMAIL
  const avatar = process.env.NUXT_DEV_USER_AVATAR

  if (!name || !email || !avatar) return

  let devUser: ReturnType<typeof sessionUser> | undefined

  nitroApp.hooks.hook('request', async (event) => {
    const session = await getUserSession(event)
    if (session.user) return

    if (!devUser) {
      const user = await userRepository.findOrCreate({
        name, email, avatar, username: name, provider: 'github', providerId: DEV_PROVIDER_ID
      })
      devUser = sessionUser(user)
    }

    await replaceUserSession(event, { user: devUser })
  })
})
