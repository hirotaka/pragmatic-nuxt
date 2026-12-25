import tailwindcss from "@tailwindcss/vite";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  // Layers configuration
  extends: [
    "./layers/auth",
    "./layers/discussions",
    "./layers/users",
    "./layers/teams",
  ],
  modules: [
    "@nuxthub/core",
    "@pinia/nuxt",
    "nuxt-auth-utils",
    "@nuxt/eslint",
    "@nuxt/test-utils/module",
    "shadcn-nuxt",
    "@nuxt/icon",
  ],
  devtools: { enabled: true },
  app: {
    head: {
      link: [
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      ],
    },
  },
  css: ["~/assets/css/tailwind.css"],
  // Nuxt 4 compatibility
  future: {
    compatibilityVersion: 4,
  },
  // Nuxt 4 experimental features
  experimental: {
    sharedPrerenderData: true,
  },
  compatibilityDate: "2025-07-15",
  nitro: {
    ignore: ["**/__tests__/**", "**/*.test.*", "**/*.spec.*"],
    preset: "node-server",
    typescript: {
      tsConfig: {
        include: ["../test/support/requestRuntime.ts"],
      },
    },
    experimental: {
      tasks: true,
    },
  },
  hub: {
    db: "sqlite",
    dir: process.env.NUXT_HUB_DIR || ".data",
  },
  vite: {
    plugins: [tailwindcss()],
  },
  typescript: {
    strict: true,
    typeCheck: true,
    tsConfig: {
      include: ["../test/unit/**/*", "../test/e2e/**/*", "../layers/*/test/**/*"],
      exclude: ["../**/.agents/**"],
    },
    nodeTsConfig: {
      include: ["../playwright.config.ts"],
    },
  },
  eslint: {
    config: {
      stylistic: {
        quotes: "double",
        semi: true,
      },
    },
  },
  icon: {
    provider: "none",
    serverBundle: false,
    fallbackToApi: false,
    clientBundle: {
      icons: ["uil:github"],
      scan: false,
    },
  },
  shadcn: {
    prefix: "",
    componentDir: "@/components/ui",
  },
});
