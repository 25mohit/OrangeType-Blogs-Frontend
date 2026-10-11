# AWS deployment

OrangeType now runs as one full-stack Next.js application. Amplify hosts the UI and `/api/*`; EventBridge Scheduler invokes a small Lambda to publish due posts and generate a daily Gemini news post.

## 1. Rotate secrets

The previous `.env.local` was tracked by Git. Rotate its OAuth client secrets and application secrets before production deployment. Do not reuse values from that file.

Generate each secret locally with:

```bash
openssl rand -base64 48
```

Use different values for `NEXTAUTH_SECRET`, `APP_JWT_SECRET`, and `CRON_SECRET`.

## 2. Deploy Amplify

1. Push this repository to the Git provider used by Amplify.
2. Create an Amplify Hosting app and connect the production branch.
3. Confirm that Amplify reads `amplify.yml` and uses `.next` as its artifact directory.
4. Use the Amazon Linux 2023 build image. `amplify.yml` selects Node.js 22, which Amplify supports for SSR compute.
5. Add the variables listed in `.env.example` through **Hosting > Environment variables**. The build specification copies only this explicit allowlist into `.env.production` so they are available to the Next.js server runtime. Never use `NEXT_PUBLIC_` for secrets, and restrict access to Amplify build artifacts because the server environment file is part of the deployment artifact.
6. Set `NEXT_PUBLIC_SITE_URL`, `NEXTAUTH_URL`, and `CLIENT_URL` to the final HTTPS domain.
7. Leave `NEXT_PUBLIC_API_URL` empty so browser requests use same-origin `/api`.
8. Deploy and verify `/api/health`.

MongoDB Atlas must allow connections from Amplify compute. Create a database user restricted to the OrangeType database and use a long generated password.

Amplify Hosting currently supports Next.js compute through version 15, which is why this project is pinned to Next.js 15 rather than 16.

## 3. Deploy scheduled publishing

Install the AWS SAM CLI and configure AWS credentials. From this directory run:

```bash
sam build --template-file aws/template.yaml
sam deploy --guided
```

Use these guided values:

- Stack name: `orangetype-scheduled-publisher`
- Region: the region closest to the audience and database
- `AppBaseUrl`: the final Amplify URL, for example `https://blogs.orangetype.in`
- `CronSecret`: exactly the same value configured in Amplify
- `NewsGenerationSchedule`: keep the default daily schedule or enter another EventBridge schedule expression
- Allow SAM to create IAM roles
- Do not save arguments to `samconfig.toml`, because the deployment parameters include `CronSecret`

For later infrastructure updates, run the guided deployment again so the secret is entered interactively rather than stored in a project file:

```bash
sam build --template-file aws/template.yaml
sam deploy --guided
```

## 4. Verify

1. Create a draft and schedule it two or three minutes ahead.
2. Check the `orangetype-scheduled-publisher` Lambda logs in CloudWatch.
3. Confirm the post becomes published within roughly one minute after `scheduledFor`.
4. Configure `GEMINI_API_KEY`, `AI_USER_1_UUID`, `AI_USER_2_UUID`, and `AI_USER_3_UUID` in Amplify. Each user variable must contain a different existing MongoDB user `_id`. Configure `AI_PUBLISH_WINDOW_START_UTC` and `AI_PUBLISH_WINDOW_END_UTC` when the default 06:30–17:30 UTC publication window is not suitable. Optional category and taste overrides are documented in `.env.example`.
5. Redeploy the SAM stack so the news Lambda receives the 15-minute batch timeout, then invoke the `orangetype-generate-news` schedule once from the EventBridge console.
6. Confirm `/api/health` reports `aiNews: "multi-author-configured"`, verify one scheduled post per category plus two OrangeType and three SEONova brand-focused posts, and confirm that only user 1 receives the daily summary email. With the default category assignments, a complete run schedules 18 posts at distributed random times.
7. Configure AWS Budget alerts at small thresholds such as USD 1 and USD 5. The default run makes 18 initial Gemini requests per day, with at most one additional request for any draft that fails the length or structure checks. Review Gemini, Unsplash, and AWS usage after enabling it.

## 5. Retire Express

Test registration, login, OAuth, authoring, comments, reactions, profiles, email, RSS, and scheduling in production. After the smoke tests pass, stop the Express deployment. Keep a database backup and the old repository until the new deployment is stable.
