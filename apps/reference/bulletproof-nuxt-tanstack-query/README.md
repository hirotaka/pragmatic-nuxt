# Bulletproof Nuxt with TanStack Query

This [Bulletproof Nuxt](../../bulletproof-nuxt/) reference uses Nuxt Query and [TanStack Query](../../../docs/practices/tanstack-query/index.md) for server state.

## Run locally

Copy `.env.example` to `.env` and set `NUXT_APP_SECRET` to the output of `openssl rand -hex 32`.

```sh
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Local demo account: `admin@example.com` / `password123`.

## Maintenance

The buildable baseline includes a local Cloudflare Module build and E2E tests with disposable SQLite. It does not promise parity or synchronization with the default app. It does not cover remote deployment, D1 or other hosted databases, deployed Worker behavior, or SSR isolation across concurrent requests.
