import { rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { callback, clientId, clientSecret, origin, providerPath } from './oauth'

const { hostname, port } = new URL(origin)

export default defineNuxtConfig({
  modules: [(_options, nuxt) => {
    if (!nuxt.options.dev) throw new Error('Chat fixtures are development-only')
    if (process.env.NUXT_HUB_DIR !== '.data/e2e') throw new Error('Use the isolated chat .env.test storage')
    if (Object.keys(process.env).some(key => /^(NUXT|NITRO)_(OAUTH|DEV_USER)(_|$)/.test(key))) {
      throw new Error('Remove OAuth and dev user overrides before starting the chat fixtures')
    }
    nuxt.hook('listen', (server) => {
      const address = server.address()
      if (!address || typeof address === 'string' || address.address !== hostname || address.port !== Number(port)) {
        throw new Error(`Chat fixtures must listen on ${origin}`)
      }
      nuxt.hook('close', () => rm(resolve(nuxt.options.rootDir, '.data/e2e'), { recursive: true, force: true }))
    })
  }],
  runtimeConfig: {
    oauth: {
      github: {
        clientId,
        clientSecret,
        redirectURL: callback,
        authorizationURL: `${origin}${providerPath}/authorize`,
        tokenURL: `${origin}${providerPath}/token`,
        apiURL: `${origin}${providerPath}`
      }
    }
  },
  devServer: { host: hostname, port: Number(port) }
})
