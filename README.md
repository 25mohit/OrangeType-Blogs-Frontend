# OrangeType Blogs Frontend

[OrangeType Blogs](https://blogs.orangetype.in) is a publishing platform frontend built with Next.js, React, TypeScript and Tailwind CSS. It supports browsing articles and topics, searching stories, and composing content.

Backend services are maintained separately and are not included in this repository. The frontend uses a server-side backend proxy; secrets belong only in server-side environment configuration.

## Local development

Use Node.js 20–24 and npm, as specified in `package.json`.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Configure `.env.local` for an authorized local or demo backend using the variables documented in `.env.example`. Keep credentials out of Git and out of client-side environment variables. Do not point development tests or write actions at production, and never use actual user data in fixtures.

Open http://localhost:3000. Fully independent fixture-based development without backend access is not yet implemented or verified. API-dependent features may be unavailable without an authorized backend.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```

There is no automated test script currently configured. For production-like local testing, run `npm start` after a successful build with local/demo configuration.

## Project layout

- `app/` — pages and API route handlers.
- `components/` — reusable interface components.
- `lib/` — backend adapter and shared utilities.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for local development and review guidance.

## License

Original eligible frontend software and documentation are licensed under [MIT](LICENSE). See [LICENSE-SCOPE.md](LICENSE-SCOPE.md) for exclusions, including branding, hosted article content, third-party assets and private backend code.
