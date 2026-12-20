# MG World AI Resume Builder

An MG World PERN-stack, monetized AI resume builder. The React + Tailwind client covers the
landing, auth, dashboard, and five-step resume editor, and talks to the Express
API for authentication, resume CRUD, OpenRouter-powered writing, and Razorpay
payments.

## Resume sections and templates

The editor collects personal details (including date of birth, gender, marital
status, and nationality), a professional summary, work experience, education,
and skills + languages. Every section is stored per resume.

Six live templates — **Classic, Modern, Minimal, Professional, Elegant, Dark** —
and eight accent colours can be changed from the Template/Accent panel in the
editor. The choice is saved with the resume, shown on the dashboard, and applied
to the print/PDF output. Template definitions live in
`client/src/lib/templates.ts` and the renderers in
`client/src/components/editor/ResumeTemplates.tsx`.

## Stack

- React 18 + TypeScript, Vite, Tailwind CSS
- Express + TypeScript API
- Prisma ORM with Neon Postgres
- JWT authentication (bcrypt password hashing) with email verification, password reset, and Google sign-in
- OpenRouter for professional summaries and job descriptions
- Razorpay for payments (Orders API + signed webhooks)

## Plans

| Plan | Monthly | Yearly | Resumes | AI credits |
| --- | --- | --- | --- | --- |
| Starter (free) | — | — | 1 | 5 lifetime |
| Pro | ₹499 | ₹4,999 | 20 | 100 / month |
| Premium | ₹1,299 | ₹12,999 | Unlimited | Unlimited |

Plans, prices, and limits live in `server/src/config/plans.ts`. The free tier can
be removed there if the app should be fully paid.

## Run locally

```bash
npm install
```

### 1. Create the Neon database

1. Create a project at [neon.tech](https://neon.tech).
2. Copy the **pooled** connection string into `DATABASE_URL` and the **direct**
   connection string into `DIRECT_URL`. Appending `&connect_timeout=15` to the
   pooled URL makes the first request after Neon suspends more reliable.

### 2. Configure the API

```bash
cp server/.env.example server/.env
```

Fill in `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `OPENROUTER_API_KEY`, and the
Razorpay keys. `SENDGRID_API_KEY` enables real verification/reset emails (leave
it empty locally to print them to the API console instead), and
`GOOGLE_CLIENT_ID` enables Google sign-in. Generate a JWT secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Create the tables

```bash
npm run db:generate
npm run db:deploy   # applies the included migrations
```

When you change `schema.prisma` later, create a new migration with
`npm run db:migrate` (it asks for a name). Use `npm run db:deploy` in production.

### 4. Start the app

```bash
npm run dev
```

This starts both the API on `http://localhost:5001` and the client on
`http://localhost:5173`. The Vite dev server proxies `/api` to the API, so
`VITE_API_URL` is not needed locally. To enable the Google button in local
development, put `VITE_GOOGLE_CLIENT_ID=<client-id>` in `client/.env.local`
(restart Vite after changing it) and add `http://localhost:5173` as an
authorized JavaScript origin in Google Cloud Console.

You can also run them in separate terminals with `npm run dev:server` and
`npm run dev:client`. If port 5001 is busy, start the API on another port
(for example `$env:PORT=5055; npm run dev:server` on Windows) and update the
proxy target in `client/vite.config.ts`.

## How the client talks to the API

- `client/src/lib/api.ts` is the single API client. It prefixes requests with
  `VITE_API_URL` in production and `/api` in development, and attaches the JWT
  as `Authorization: Bearer <token>`.
- `client/src/lib/auth.tsx` holds the session. The token is stored in
  `localStorage` under `resume-builder.token`; on load the app calls
  `/api/auth/me`, and protected routes redirect to `/login` when it is missing.
- The dashboard lists, creates, and deletes resumes; the editor loads a resume,
  debounce-autosaves changes, and saves explicitly on step navigation. AI Enhance
  buttons call `/api/ai/*`; the upgrade button opens Razorpay Checkout from
  `client/src/components/BillingModal.tsx`.
- Plan limits and AI quotas are enforced by the API, so the UI only displays
  errors returned by the server.

## API

All routes are prefixed with `/api`.

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| GET | `/health` | — | Health check |
| POST | `/auth/signup` | - | Create an account and email a 6-digit verification code |
| POST | `/auth/verify-email` | - | Verify the code and return a JWT |
| POST | `/auth/resend-verification` | - | Send a new verification code |
| POST | `/auth/login` | - | Log in (requires a verified email), returns a JWT |
| POST | `/auth/google` | - | Verify a Google ID token, link/create the account, return a JWT |
| POST | `/auth/forgot-password` | - | Email a password reset link |
| POST | `/auth/reset-password` | - | Set a new password with the reset token |
| GET | `/auth/me` | Bearer | Current user |
| GET | `/resumes` | Bearer | List resumes |
| POST | `/resumes` | Bearer | Create a resume (plan limit enforced) |
| GET | `/resumes/:id` | Bearer | Get one resume |
| PUT | `/resumes/:id` | Bearer | Update resume, personal info, and experiences |
| DELETE | `/resumes/:id` | Bearer | Delete a resume |
| POST | `/ai/summary` | Bearer | Generate a professional summary |
| POST | `/ai/job-description` | Bearer | Generate a work-history description |
| GET | `/billing/plans` | — | Public plan catalog |
| GET | `/billing/subscription` | Bearer | Current plan and subscription |
| POST | `/billing/order` | Bearer | Create a Razorpay order |
| POST | `/billing/verify` | Bearer | Verify checkout signature and upgrade |
| POST | `/billing/webhook` | Razorpay | Handle `payment.captured` / `payment.failed` |

Send the token as `Authorization: Bearer <token>`.

New accounts must verify their email with the 6-digit code before they can log
in, unless they sign up with Google (Google verifies the email and the account
is created already verified). Google ID tokens are verified server-side against
`GOOGLE_CLIENT_ID`, and Google-only accounts get an unguessable random password
hash. Codes expire after 15 minutes, allow 5 attempts, and are stored as an HMAC
rather than plaintext. Password reset links expire after 30 minutes, are
single-use, and invalidate existing sessions via a token version. In local
development an empty `SENDGRID_API_KEY` logs emails to the API console (and the
signup/verify response includes a dev-only code); production requires SendGrid.
Emails are sent with Nodemailer through SendGrid's HTTPS API, so no SMTP ports
are needed (Render's free plan blocks outbound SMTP). `EMAIL_FROM` must be a
Single Sender Verified address (or an authenticated domain) in SendGrid.

The resume JSON matches the client model: `personal` is nested, and experiences
are replaced on each `PUT`.

## Payments

1. The client calls `POST /api/billing/order` with `{ planId, billingCycle }`.
2. The API creates a Razorpay order and stores it as `CREATED`.
3. The client opens Razorpay Checkout with the returned `orderId` and public
   `keyId`.
4. On success the client calls `POST /api/billing/verify`; the API checks the
   HMAC signature, marks the payment `PAID`, upgrades the user, and sets the
   period end.
5. The webhook is the safety net when the browser closes after payment. Add
   `https://your-api.example.com/api/billing/webhook` in the Razorpay dashboard,
   subscribe to `payment.captured` and `payment.failed`, and use the same secret
   as `RAZORPAY_WEBHOOK_SECRET`.

Purchases are one-time orders per billing cycle. The subscription's
`currentPeriodEnd` records access; a production deployment should add a scheduled
job to downgrade expired plans.

## AI credits

- AI calls run only on the server, so the OpenRouter key is never exposed.
- Each successful generation consumes one credit; failures refund the credit.
- Paid plans get their monthly quota reset lazily on the next generation after a
  month.
- Free plan credits are lifetime.
- Set `OPENROUTER_MODEL` to any OpenRouter model id (default:
  `openai/gpt-4o-mini`).

## Project layout

```text
client/
  public/assets/       Local portrait and feature imagery
  src/components/      Landing, auth, dashboard, billing, and editor UI
  src/lib/api.ts       Typed fetch client for the API
  src/lib/auth.tsx     Auth provider, useAuth hook, protected routes
  src/lib/resumeStore.ts  Shared resume/user types and small helpers
  src/pages/           Route-level pages
  src/index.css        Tailwind layers, fonts, shared input and print styles
server/
  prisma/schema.prisma Users, resumes, experiences, subscriptions, payments
  src/config/          Plan catalog and limits
  src/lib/             Prisma, JWT, Razorpay, OpenRouter, serializers
  src/middleware/      Auth and error handling
  src/routes/          Auth, resumes, AI, and billing endpoints
  src/services/        AI credits and payment fulfilment
  .env.example         Required environment variables
vercel.json            Client build and SPA rewrites
render.yaml            API blueprint, env vars, health check
```

## Deploy

### API on Render

1. Push the repository to GitHub and create a **Blueprint** in Render, or create
   a **Web Service** manually with:
   - Runtime: Node
   - Build command:
     `npm ci --include=dev && npm run db:generate && npm run build:server && npm run db:deploy`
   - Start command: `npm run start --workspace server`
   - Health check path: `/api/health`
2. Set these environment variables:

   | Variable | Value |
   | --- | --- |
   | `NODE_ENV` | `production` |
   | `DATABASE_URL` | Neon **pooled** URL (add `&connect_timeout=15` for cold starts) |
   | `DIRECT_URL` | Neon **direct** URL |
   | `CLIENT_URL` | Your Vercel URL (e.g. `https://your-app.vercel.app`). Comma-separate several origins; `https://*.vercel.app` allows preview deployments. |
   | `JWT_SECRET` | 32+ random characters |
   | `GOOGLE_CLIENT_ID` | Google OAuth **Web** client ID used to verify Google sign-in ID tokens |
   | `SENDGRID_API_KEY` | SendGrid API key with Mail Send permission for verification codes and password reset emails (required in production) |
   | `EMAIL_FROM` | SendGrid Single Sender Verified address (or authenticated domain), e.g. `MG World <you@gmail.com>` |
   | `OPENROUTER_API_KEY` | OpenRouter key |
   | `OPENROUTER_MODEL` | `openai/gpt-4o-mini` (or another model) |
   | `RAZORPAY_KEY_ID` | Razorpay key id |
   | `RAZORPAY_KEY_SECRET` | Razorpay key secret |
   | `RAZORPAY_WEBHOOK_SECRET` | Secret from the Razorpay webhook settings |

   For email, create a SendGrid API key with **Mail Send** permission and verify
   a sender under **Sender Authentication → Single Sender Verification**. Set
   `SENDGRID_API_KEY` and `EMAIL_FROM` to that exact verified address. Nodemailer
   uses SendGrid's HTTPS API, so no SMTP ports are needed.

   `PORT` is provided by Render; do not set it. A ready-to-paste copy of these
   values is generated locally at `server/.env.render` (git-ignored), or use
   Render's **Add from .env** button.
3. The build applies `prisma migrate deploy` to Neon. Keep the direct URL in
   `DIRECT_URL` so migrations bypass the connection pooler.
4. After the first deploy, confirm `https://<service>.onrender.com/api/health`
   returns `"status":"ok"` and shows the deployed `commit`, `environment`,
   `emailConfigured`, and `googleConfigured` fields.

### Client on Vercel

1. Import the repository into Vercel.
2. Keep the **Root Directory** at the repository root. `vercel.json` sets the
   Vite framework, runs `npm run build`, publishes `client/dist`, and rewrites
   all routes to `index.html` so `/dashboard` and `/editor/:id` work on refresh.
3. Add the environment variables:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`. The `/api`
     suffix is optional: an origin-only value is normalized automatically.
   - `VITE_GOOGLE_CLIENT_ID` = the same Google OAuth **Web** client ID as the API
     (see below). It is baked into the build, so redeploy after adding it.
4. Deploy, then copy the production URL into Render's `CLIENT_URL` and redeploy
   the API so CORS allows it.

### Google sign-in

1. In Google Cloud Console, create (or select) a project and configure the
   OAuth consent screen (External, add your app name and support email).
2. Go to **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
3. Choose **Web application** and add **Authorized JavaScript origins**:
   `http://localhost:5173` and your Vercel production origin
   (`https://<your-app>.vercel.app`). Redirect URIs are not needed for the
   Google Identity Services popup flow.
4. Copy the client ID (ends in `.apps.googleusercontent.com`) to both:
   - Render: `GOOGLE_CLIENT_ID`
   - Vercel: `VITE_GOOGLE_CLIENT_ID` (then redeploy the client)
5. Google sign-in creates verified accounts without sending email. Existing
   email/password accounts with the same verified email are linked on first
   Google sign-in. No client secret is stored on the server.

### Razorpay webhook

In the Razorpay dashboard, add `https://<your-render-service>.onrender.com/api/billing/webhook`
with `RAZORPAY_WEBHOOK_SECRET` as the secret and the `payment.captured` and
`payment.failed` events enabled. Keep test keys until you have completed a test
payment against the deployed app, then switch to live keys and update Render.

### Post-deploy checks

- Sign up, create a resume, edit it, and reload the editor.
- Generate a summary and a job description (credits should decrease).
- Upgrade with a Razorpay test payment; the plan should change to Pro/Premium.
- Open the app at a deep link such as `/dashboard` directly to verify SPA
  rewrites.
- If any credentials were shared in chat or committed by mistake, rotate the
  Neon password, OpenRouter key, Razorpay key pair, and JWT secret before launch.

## Production build

```bash
npm run build         # client
npm run build:server  # API
```

Run the API with `npm run start --workspace server` after applying migrations
with `npm run db:deploy`.

## Next phase

- Move resume photos to object storage instead of data URLs
- Add a scheduled job for subscription expiry and monthly credit resets
- Add password reset and email verification
- Add a proper PDF export (the Download button currently opens the print dialog)
- Add automated API tests and CI
