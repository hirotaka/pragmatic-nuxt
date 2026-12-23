# Bulletproof Nuxt with VeeValidate

This [Bulletproof Nuxt](../../bulletproof-nuxt/) reference preserves the VeeValidate and Zod 3 form implementation.

## Run locally

Copy `.env.example` to `.env` and set `NUXT_APP_SECRET` to the output of `openssl rand -hex 32`. Keep the example database URL for local SQLite.

```sh
pnpm install
pnpm db:push
pnpm db:seed
pnpm dev
```

Local demo account: `admin@example.com` / `password123`.
