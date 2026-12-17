# Chat

A Nuxt chat app.

## Run locally

Use the [required Node version](package.json) and [workspace pnpm version](../../package.json). From the repository root:

```sh
cd apps/chat
pnpm install
pnpm dev
```

Open the URL printed by Nuxt. No credentials are required to start the app. Nuxt Auth Utils generates `NUXT_SESSION_PASSWORD` in `.env` for local development.

For AI replies, add `AI_GATEWAY_API_KEY` to `.env`. GitHub sign-in is optional. To enable it, add the [OAuth credentials](.env.example) and register `/auth/github` on your local origin as the callback URL. Restart the dev server after editing `.env`.

## Tests

Stop the server first. Run the suites separately because NuxtHub regenerates the storage clients at startup.

```sh
pnpm test:unit
pnpm exec playwright install chromium  # Once
pnpm test:e2e
pnpm exec nuxt prepare                 # Restore the regular storage clients
```
