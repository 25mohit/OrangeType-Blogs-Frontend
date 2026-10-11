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

The SAM stack invokes `/api/cron/generate-news` once per day at 06:00 UTC. In multi-author mode the endpoint generates one article for every configured category plus five brand-focused articles: two for OrangeType and three for SEONova. The normal 13-category configuration therefore produces 18 articles in a complete daily run. Concurrency is limited to two Gemini calls. Generated articles are saved as scheduled posts and assigned stable randomized times distributed across `AI_PUBLISH_WINDOW_START_UTC` and `AI_PUBLISH_WINDOW_END_UTC` (defaults: 06:30–17:30 UTC). The every-minute scheduled publisher makes each article public when its assigned time arrives. Each generation job has a distinct editorial prompt and UTC-day run key that prevents duplicate generation or rescheduling during retries.

Set `GEMINI_API_KEY`, `AI_USER_1_UUID`, `AI_USER_2_UUID`, and `AI_USER_3_UUID` in Amplify. Each ID must be a different existing MongoDB user `_id`. `AI_USER_UUID` remains a backward-compatible alias for user 1; when users 2 and 3 are absent, the job preserves the legacy behavior of producing one article per day. Default multi-author assignments cover all categories without overlap:

- User 1: Technology & AI, Programming & Development, Science & Future, Typing & Keyboards
- User 2: Business & Startups, Career & Productivity, Education & Learning, Money & Finance
- User 3: Design & Creativity, Health & Wellness, Culture & Society, Arts/Writing/Entertainment, Lifestyle & Travel

Override assignments with the comma-separated `AI_USER_1_CATEGORIES`, `AI_USER_2_CATEGORIES`, and `AI_USER_3_CATEGORIES` variables. The combined assignments must still cover every supported category exactly once. Optional `AI_USER_1_TASTE`, `AI_USER_2_TASTE`, and `AI_USER_3_TASTE` values append project-specific direction to the built-in editorial prompts. Only user 1 receives one deduplicated daily summary email; users 2 and 3 never receive AI publication emails. `/api/health` reports `aiNews: "multi-author-configured"` when all three authors are ready.

Brand-focused jobs rotate deterministically across all configured authors each UTC day, using each selected author's taste. OrangeType posts include contextual links to `orangetype.in` tools and `blogs.orangetype.in`; SEONova posts include verified product links from `seonova.io` and a linked SEONova brand visual. The links are enforced after HTML sanitization, while the prompts require useful, evidence-led editorial content rather than advertisements. Brand jobs use their own run keys, so they do not collide with the ordinary category article for the same category.

## Security

- OAuth account exchange requires a verified NextAuth session.
- Rich blog HTML is sanitized on write and read.
- Authentication and password endpoints use MongoDB-backed rate limits.
- The scheduler fails closed unless `CRON_SECRET` is configured.
- Cache revalidation requires an authenticated application token.
- `.env` files are ignored; only `.env.example` is tracked.

Rotate any credentials that previously appeared in the tracked `.env.local` before deploying.
