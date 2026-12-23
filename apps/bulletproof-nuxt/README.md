# 🛡️  Bulletproof Nuxt

A simple, scalable architecture for full-stack Nuxt applications.

Inspired by [Bulletproof React](https://github.com/alan2207/bulletproof-react), Bulletproof Nuxt shows how to organize features into Nuxt layers so the code stays easy to understand and change as the app grows. Use the app and its docs as a reference for your own project.

## 🚀 Run locally

Copy `.env.example` to `.env` and set `NUXT_APP_SECRET` to the output of `openssl rand -hex 32`.

```sh
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Local demo account: `admin@example.com` / `password123`.

## Testing

For Playwright. Before the first E2E run, install Chromium with `pnpm exec playwright install chromium`.

```sh
pnpm test:unit
pnpm test:e2e:ci
```

## 📚 Documentation

- [💻 Application Overview](../../docs/bulletproof-nuxt/application-overview.md)
- [⚙️ Project Standards](../../docs/bulletproof-nuxt/project-standards.md)
- [🗄️ Project Structure](../../docs/bulletproof-nuxt/project-structure.md)
- [🧱 Components And Styling](../../docs/bulletproof-nuxt/components-and-styling.md)
- [📡 API Layer](../../docs/bulletproof-nuxt/api-layer.md)
- [🗃️ State Management](../../docs/bulletproof-nuxt/state-management.md)
- [🧪 Testing](../../docs/bulletproof-nuxt/testing.md)
- [⚠️ Error Handling](../../docs/bulletproof-nuxt/error-handling.md)
- [🔐 Security](../../docs/bulletproof-nuxt/security.md)
- [🚄 Performance](../../docs/bulletproof-nuxt/performance.md)
- [📚 Additional Resources](../../docs/bulletproof-nuxt/additional-resources.md)
