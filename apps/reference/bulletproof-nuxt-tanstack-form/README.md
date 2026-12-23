# Bulletproof Nuxt with TanStack Form

This [Bulletproof Nuxt](../../bulletproof-nuxt/) reference uses TanStack Vue Form with Zod. It runs on Node.js with SQLite.

## Run locally

```sh
pnpm install
cp .env.example .env
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Local demo account: `admin@example.com` / `password123`.
