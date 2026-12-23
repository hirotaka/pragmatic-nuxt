# Bulletproof Nuxt with Formwerk

This [Bulletproof Nuxt](../../bulletproof-nuxt/) reference uses Formwerk with Zod for form handling.

## Run locally

Copy `.env.example` to `.env` and set `NUXT_APP_SECRET` to the output of `openssl rand -hex 32`. Keep the example database URL for local SQLite.

```sh
pnpm install
pnpm db:push
pnpm db:seed
pnpm dev
```

Local demo account: `admin@example.com` / `password123`.
