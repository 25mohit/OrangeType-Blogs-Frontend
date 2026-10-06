# OrangeType Blogs

OrangeType is a full-stack blogging platform built with Next.js 15, React 19, TypeScript, Tailwind CSS, MongoDB, Mongoose, and NextAuth.

The UI and backend API now live in this repository. The old Express application is no longer required after production smoke testing.

## Application structure

```text
app/                    Next.js pages and Route Handlers
app/api/[...path]/      Application API entry point
components/             Client and server UI components
lib/api.ts              Browser/server API client
lib/server/             Database, models, auth, email, API and jobs
aws/                    SAM infrastructure for recurring publishing and AI news jobs
```

The API preserves the previous endpoint contract under same-origin `/api`, including authentication, blogs, categories, comments, reactions, profiles, notifications, RSS, and scheduled publishing.

LinkedIn OAuth and the LinkedIn posting worker were intentionally removed.

## Local development

Requirements:

- Node.js 20, 22, or 24
- MongoDB Atlas or a local MongoDB deployment

Setup:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill in at minimum:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=...
APP_JWT_SECRET=...
MONGODB_URI=...
CRON_SECRET=...
```

OAuth, email, and AI news variables are optional for the corresponding features. Secrets must never use the `NEXT_PUBLIC_` prefix.

## Commands

```bash
npm run dev
npm run build
npm start
```

## Scheduled posts

Scheduling a post stores `status: scheduled` and `scheduledFor` in MongoDB. In production, EventBridge Scheduler invokes the Lambda in `aws/` every minute. That Lambda securely calls `/api/cron/publish-scheduled`, which publishes due posts and emails their authors.

See [AWS_DEPLOYMENT.md](./AWS_DEPLOYMENT.md) for Amplify and SAM deployment instructions.

## Automated news posts

The SAM stack also invokes `/api/cron/generate-news` once per day at 06:00 UTC. The endpoint selects from an explicit set of AI-supported topics, fetches an unprocessed headline, asks Gemini to create an original article, and publishes it under the user identified by `AI_USER_UUID`. Generated posts are labelled as AI-assisted and retain the originating news lead. Set `GEMINI_API_KEY` and `AI_USER_UUID` in the Amplify environment; `AI_USER_UUID` must be the MongoDB `_id` of an existing user. The schedule can be changed through the SAM `NewsGenerationSchedule` parameter. `/api/health` reports `aiNews: "configured"` when both variables are available to the deployed server.

## Security

- OAuth account exchange requires a verified NextAuth session.
- Rich blog HTML is sanitized on write and read.
- Authentication and password endpoints use MongoDB-backed rate limits.
- The scheduler fails closed unless `CRON_SECRET` is configured.
- Cache revalidation requires an authenticated application token.
- `.env` files are ignored; only `.env.example` is tracked.

Rotate any credentials that previously appeared in the tracked `.env.local` before deploying.
