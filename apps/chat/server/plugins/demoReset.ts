import { resetDemoData, type ChatResetBindings } from '../jobs/resetDemoData'

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('cloudflare:scheduled', async ({ controller, env }) => {
    if (controller.cron !== '17 20 * * *') return

    controller.noRetry()
    // Nitro exposes the bindings as unknown; the production Worker declares DB and BLOB.
    await resetDemoData(env as ChatResetBindings)
  })
})
