export default defineNitroPlugin(() => {
  sessionHooks.hook('fetch', (session) => {
    // Older cookies can still contain an entire user record.
    if (session.user) session.user = sessionUser(session.user)
  })
})
