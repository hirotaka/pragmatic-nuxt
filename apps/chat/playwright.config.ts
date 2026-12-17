import { fileURLToPath } from 'node:url'
import { defineConfig, devices } from '@playwright/test'
import type { ConfigOptions } from '@nuxt/test-utils/playwright'
import { origin } from './test/support/chat-fixtures/oauth'

export default defineConfig<ConfigOptions>({
  testDir: './test/e2e',
  outputDir: 'playwright/test-results',
  use: {
    ...devices['Desktop Chrome'],
    nuxt: { rootDir: fileURLToPath(new URL('.', import.meta.url)), host: origin },
    serviceWorkers: 'block'
  },
  webServer: {
    command: 'pnpm test:e2e:dev',
    url: origin,
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 }
  }
})
