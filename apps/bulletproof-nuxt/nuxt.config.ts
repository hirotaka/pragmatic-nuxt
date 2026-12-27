import tailwindcss from "@tailwindcss/vite";

const databaseId = process.env.D1_DATABASE_ID?.trim();

const isCloudflareBuild = process.env.NITRO_PRESET === "cloudflare_module";
const buildBranch = process.env.WORKERS_CI_BRANCH || "main";
const isPreviewBuild = buildBranch !== "main";
const isPostgresBuild = process.env.NUXT_HUB_DB_DIALECT === "postgresql";
const isCloudflarePostgresBuild = isCloudflareBuild && isPostgresBuild;
const hasCloudflareD1Config = isCloudflareBuild && !isPostgresBuild && Boolean(databaseId);
const hasDemoReset = hasCloudflareD1Config && process.env.WORKERS_CI_BRANCH === "main";

// Worker Previews don't inherit the top-level DB binding. Use the same D1
// database for the demo's Preview runtime and Wrangler migrations.
const previewWrangler = {
  name: "bulletproof-nuxt",
  previews: {
    d1_databases: [{ binding: "DB", database_id: databaseId }],
  },
};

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
    "@regle/nuxt",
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
    ignore: [
      "**/__tests__/**",
      "**/*.test.*",
      "**/*.spec.*",
      ...(hasDemoReset ? [] : ["**/plugins/demoReset.ts"]),
    ],
    cloudflare: hasCloudflareD1Config && isPreviewBuild
      ? { wrangler: previewWrangler }
      : undefined,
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
    db: isCloudflarePostgresBuild
      ? {
          dialect: "postgresql",
          driver: "neon-http",
          applyMigrationsDuringBuild: process.env.NUXT_HUB_DB_APPLY_MIGRATIONS !== "false",
        }
      : isPostgresBuild
        ? "postgresql"
        : isCloudflareBuild
          ? {
              dialect: "sqlite",
              driver: "d1",
              connection: { databaseId },
              applyMigrationsDuringBuild: false,
            }
          : "sqlite",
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
