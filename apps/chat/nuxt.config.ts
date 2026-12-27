import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { privateHeaders } from './server/utils/private-headers'

const dataDir = process.env.NUXT_HUB_DIR || '.data'
const isCloudflareBuild = process.env.NITRO_PRESET === 'cloudflare_module'
const isPreviewBuild = isCloudflareBuild && (process.env.WORKERS_CI_BRANCH || 'main') !== 'main'
const hasDemoReset = isCloudflareBuild && process.env.WORKERS_CI_BRANCH === 'main'
const preset = isCloudflareBuild ? 'cloudflare_module' : 'node-server'
const databaseVariable = isPreviewBuild ? 'PREVIEW_D1_DATABASE_ID' : 'D1_DATABASE_ID'
const bucketVariable = isPreviewBuild ? 'PREVIEW_R2_BUCKET_NAME' : 'R2_BUCKET_NAME'
const databaseId = process.env[databaseVariable]?.trim()
const bucketName = process.env[bucketVariable]?.trim()

if (isCloudflareBuild && !databaseId) throw new Error(`${databaseVariable} is required for a Cloudflare build`)
if (isCloudflareBuild && !bucketName) throw new Error(`${bucketVariable} is required for a Cloudflare build`)

const previewDatabase = { binding: 'DB', database_id: databaseId, database_name: 'pragmatic-nuxt-chat-preview' }

// Worker Previews do not inherit production storage bindings.
const previewWrangler = {
  d1_databases: [previewDatabase],
  previews: {
    d1_databases: [previewDatabase],
    r2_buckets: [{ binding: 'BLOB', bucket_name: bucketName }]
  }
}

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/icon',
    '@nuxtjs/color-mode',
    '@nuxtjs/mdc',
    '@nuxthub/core',
    'nuxt-auth-utils',
    'nuxt-charts',
    'shadcn-nuxt'
  ],

  components: [
    { path: '~/components/prose', pathPrefix: false, global: true },
    '~/components'
  ],

  devtools: {
    enabled: true
  },

  css: [
    'vue-sonner/style.css',
    '~/assets/css/main.css'
  ],

  colorMode: {
    classSuffix: '',
    disableTransition: true
  },

  mdc: {
    headings: {
      anchorLinks: false
    },
    highlight: {
      // noApiRoute: true
      shikiEngine: 'javascript'
    },
    components: {
      map: {
        root: 'span'
      }
    }
  },

  routeRules: {
    '/': { headers: privateHeaders },
    '/chat/**': { headers: privateHeaders },
    '/__nuxt_error': { headers: privateHeaders },
    '/auth/**': { headers: privateHeaders },
    '/api/_auth/**': { headers: privateHeaders },
    '/api/chats': { headers: privateHeaders },
    '/api/chats/**': { headers: privateHeaders },
    '/api/upload/**': { headers: privateHeaders }
  },

  sourcemap: {
    server: false,
    client: false
  },

  experimental: {
    viewTransition: true
  },

  compatibilityDate: '2025-04-01',

  nitro: {
    preset,
    ignore: hasDemoReset ? [] : ['**/plugins/demoReset.ts'],
    cloudflare: isPreviewBuild ? { wrangler: previewWrangler } : undefined,
    experimental: {
      openAPI: true
    }
  },

  hub: {
    dir: dataDir,
    hosting: preset,
    db: {
      dialect: 'sqlite',
      applyMigrationsDuringBuild: false,
      ...(isCloudflareBuild
        ? { driver: 'd1', connection: { databaseId } }
        : { driver: 'libsql', connection: { url: pathToFileURL(resolve(dataDir, 'sqlite.db')).href, authToken: '' } })
    },
    blob: isCloudflareBuild
      ? { driver: 'cloudflare-r2', bucketName, binding: 'BLOB' }
      : { driver: 'fs', dir: join(dataDir, 'blob') }
  },

  vite: {
    // Let Nitro share one Vue runtime between the SSR entry and external UI components.
    environments: {
      ssr: {
        build: { rolldownOptions: { external: ['vue', 'vue/server-renderer'] } }
      }
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    plugins: [tailwindcss() as any],
    build: {
      chunkSizeWarningLimit: 1500
    },
    css: {
      devSourcemap: false
    },
    optimizeDeps: {
      include: [
        'striptags',
        '@ai-sdk/vue',
        'ai',
        'shiki-stream/vue',
        'shiki',
        'shiki/engine-javascript.mjs'
      ]
    }
  },

  typescript: {
    serverTsConfig: {
      include: ['../test/support/requestRuntime.ts', '../test/unit/**/*.ts']
    },
    nodeTsConfig: {
      include: ['../playwright.config.ts', '../vitest.config.ts', '../test/e2e/**/*.ts']
    }
  },

  hooks: {
    'nitro:config'(config) {
      const apiError = fileURLToPath(new URL('./server/private-api-error.ts', import.meta.url))
      config.errorHandler = [apiError, config.errorHandler ?? []].flat()
    },
    // Suppress sourcemap warnings from upstream plugins (nuxt:module-preload-polyfill,
    // @tailwindcss/vite) that do not generate sourcemaps for their transformations.
    'vite:extendConfig'(config) {
      const customLogger = config.customLogger as
        { warn: (...args: unknown[]) => void } | undefined
      if (customLogger) {
        const originalWarn = customLogger.warn.bind(customLogger)
        customLogger.warn = (msg: unknown, ...args: unknown[]) => {
          if (typeof msg === 'string' && msg.includes('Sourcemap is likely to be incorrect')) return
          originalWarn(msg, ...args)
        }
      }
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  shadcn: {
    prefix: '',
    componentDir: './app/components/ui'
  }
})
