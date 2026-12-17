import { randomUUID } from 'node:crypto'
import { rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createTest } from '@nuxt/test-utils/e2e'
import type { ModuleOptions } from '@nuxthub/core'
import { afterAll, afterEach, beforeAll, beforeEach, test as base, vi } from 'vitest'
import { createMockProvider } from './model'

export function setupRequestTests() {
  const rootDir = fileURLToPath(new URL('../../', import.meta.url))
  const buildDir = resolve(rootDir, '.nuxt/test', randomUUID())
  const dir = resolve(buildDir, 'data')
  const database = resolve(dir, 'test.db')
  const blobDir = resolve(dir, 'blob')
  const hub: ModuleOptions = {
    dir,
    db: { dialect: 'sqlite', connection: { url: pathToFileURL(database).href }, applyMigrationsDuringBuild: true },
    blob: { driver: 'fs', dir: blobDir }
  }
  const nuxtConfig = {
    // Build only Nitro so the test can inspect the mock's calls in the same process.
    builder: { bundle: async () => {} },
    experimental: { noVueServer: true },
    nitro: { preset: 'node', entry: resolve(rootDir, 'test/support/requestRuntime.ts') },
    runtimeConfig: { session: { password: randomUUID() } },
    hub
  }
  const nuxt = createTest({ rootDir, buildDir, browser: false, server: false, build: true, dev: false, nuxtConfig })

  let app: typeof import('./requestRuntime')
  const previousFetch = globalThis.$fetch

  beforeAll(async () => {
    await nuxt.beforeAll()
    const entry = pathToFileURL(resolve(buildDir, 'output/server/index.mjs'))
    app = await import(/* @vite-ignore */ entry.href)
    await app.listen(database)
  }, nuxt.ctx.options.setupTimeout)

  beforeEach(nuxt.beforeEach)
  afterEach(nuxt.afterEach)
  afterAll(async () => {
    try {
      await app?.close()
    } finally {
      globalThis.$fetch = previousFetch
      await nuxt.afterAll()
    }
  })

  const test = base.extend('api', { auto: true }, ({ onTestFinished }) => {
    const { provider, models } = createMockProvider()
    vi.stubGlobal('AI_SDK_DEFAULT_PROVIDER', provider)
    onTestFinished(async () => {
      vi.unstubAllGlobals()
      await app.clearDatabase()
      await rm(blobDir, { recursive: true, force: true })
    })
    return { chatRepository: app.chatRepository, blob: app.blob, userId: app.userId, models }
  })

  const request = (path: string, init?: RequestInit) => app.request(path, init)
  const post = (path: string, body: unknown) => request(path, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body)
  })
  return { test, request, post }
}
