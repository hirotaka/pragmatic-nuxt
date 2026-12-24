# Bulletproof Nuxt with Formwerk

This [Bulletproof Nuxt](../../bulletproof-nuxt/) reference uses [Formwerk](https://formwerk.dev/) with Zod. It runs on Node.js with SQLite.

## Run locally

```sh
pnpm install
cp .env.example .env
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Local demo account: `admin@example.com` / `password123`.
