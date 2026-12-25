# Bulletproof Nuxt with Formisch

This [Bulletproof Nuxt](../../bulletproof-nuxt/) reference uses [Formisch](https://formisch.dev/vue/) with Valibot for client-side forms and keeps Zod validation on the server. It runs on Node.js with SQLite.

## Run locally

Copy `.env.example` to `.env` and set `NUXT_APP_SECRET` to the output of `openssl rand -hex 32`.

```sh
pnpm install --frozen-lockfile
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Local demo account: `admin@example.com` / `password123`.
