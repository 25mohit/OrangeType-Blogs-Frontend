# OrangeType Blogs Frontend

Next.js 16/React 19 frontend hosted by AWS Amplify at `https://blogs.orangetype.in`.

All application APIs, authentication, MongoDB access, email, AI generation, and scheduled jobs live in the separate `OrangeType-Blogs-Backend` service at `https://api.blogs.orangetype.in`. This repository must not contain backend credentials.

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Run the backend on port 5000 and use:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_DISABLE_SEO=true
```

## Amplify configuration

Production variables:

```env
NEXT_PUBLIC_API_URL=https://api.blogs.orangetype.in/api
NEXT_PUBLIC_SITE_URL=https://blogs.orangetype.in
NEXT_PUBLIC_ENABLE_PRODUCTION_SEO=true
```

`amplify.yml` copies only these public frontend variables into the Next.js build environment. Do not configure MongoDB, JWT, OAuth client secrets, SES, Gemini, Unsplash, cron, or AI author secrets in Amplify after backend cutover.

## Commands

```bash
npm run dev
npm run typecheck
npm run build
npm start
```

## Authentication

Email/password calls go directly to the backend with credentialed requests. Social-login buttons redirect to backend-owned Google, GitHub, or GitLab OAuth flows. The backend keeps a secure HTTP-only cookie for same-site deployments and also returns a bearer session for cross-site deployments such as the temporary Tailscale Funnel. OAuth delivers that bearer session in the redirect URL fragment, which the login page stores before immediately removing the fragment from the address bar.

Users will need to sign in once after migration because the old frontend-hosted cookie cannot be transferred safely between hosts.
