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

First-time and experienced contributors are welcome. Start with the [open issues](https://github.com/25mohit/OrangeType-Blogs-Frontend/issues) and [open pull requests](https://github.com/25mohit/OrangeType-Blogs-Frontend/pulls) to avoid duplicating work. Issues marked **good first issue** or **help wanted** are useful starting points when available.

**Where to help:** Accessible reading and form interactions; reliable validation and error states; frontend fixtures and test coverage; local-development documentation.

1. Read [CONTRIBUTING.md](CONTRIBUTING.md) and fork the repository from `master`.
2. Reproduce the issue locally, or explain your proposed improvement and how to test it. For larger changes, discuss the scope first.
3. Open a focused PR targeting `master`, with relevant tests and concise verification evidence. Note any limitations and disclose material AI assistance.

If you would like to collaborate on a task, describe the part you can contribute in the relevant issue. Agree on the scope with your collaborator, credit actual shared work using GitHub's [co-author guidance](https://docs.github.com/en/pull-requests/how-tos/commit-changes/creating-a-commit-with-multiple-authors), and keep reviews constructive. Use local or authorized demo data and do not access production accounts or credentials.

## Contributors

Thank you to everyone who has contributed to this project!

[![GitHub contributors](https://contrib.rocks/image?repo=25mohit/OrangeType-Blogs-Frontend)](https://github.com/25mohit/OrangeType-Blogs-Frontend/graphs/contributors)

Want to contribute? See [open issues](https://github.com/25mohit/OrangeType-Blogs-Frontend/issues) and [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Original eligible frontend software and documentation are licensed under [MIT](LICENSE). See [LICENSE-SCOPE.md](LICENSE-SCOPE.md) for exclusions, including branding, hosted article content, third-party assets and private backend code.
