# Bulletproof Nuxt with Pinia Colada

This [Bulletproof Nuxt](../../bulletproof-nuxt/) reference uses [Pinia Colada](../../../docs/practices/pinia-colada/index.md) queries and mutations for server state.

## Run locally

Copy `.env.example` to `.env` and set `NUXT_APP_SECRET` to the output of `openssl rand -hex 32`.

```sh
pnpm install
pnpm db:migrate
pnpm dev
```

Register a local account to sign in.

## Maintenance

The buildable baseline includes a local Cloudflare Module build and E2E tests with disposable SQLite. It does not promise parity or synchronization with the default app, remote deployment support, or verification against D1 or other hosted databases.
