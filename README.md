# Owambe Polls

Live party polls. A host makes a poll and shows a QR code. Guests scan it, vote from their phones with no sign-up, and the bars on the screen move live.

Built with Next.js (App Router), Supabase (Auth, Postgres with row-level security, Realtime) and Tailwind CSS. Light and dark mode included.

## Run it

1. Run `db/schema.sql` once in your group's Supabase SQL Editor.
2. `cp .env.example .env.local` and paste the two pinned lines from Secure Notes:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   ```
3. ```
   npm install
   npm run dev
   ```
   Open http://localhost:3000.

Never commit `.env.local`, a database password, or any key starting with `sb_secret_`.

## Pages

| Route | Who | What |
|---|---|---|
| `/` | everyone | Enter a poll code |
| `/login` | hosts | Log in / sign up (Supabase Auth) |
| `/dashboard` | hosts only | Create, close, reopen, delete polls |
| `/p/[code]` | guests | Vote page (public) with live bars |
| `/p/[code]/present` | everyone | Big-screen view with QR code |
| `/docs` | everyone | API reference |

Only `/dashboard` is guarded (see `proxy.ts`).

## REST API (`/api/v1`)

Entry point: `GET /api/v1` lists every resource. Full OpenAPI 3.1 spec: `GET /api/v1/openapi.json`. Human docs: `/docs`.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/v1/health` | public | Health + DB latency |
| GET | `/api/v1/polls` | host | My polls |
| POST | `/api/v1/polls` | host | Create poll `{question, options[]}` |
| GET | `/api/v1/polls/{code}` | public | Poll with live results |
| PATCH | `/api/v1/polls/{code}` | host | Open/close `{isOpen}` |
| DELETE | `/api/v1/polls/{code}` | host | Delete poll |
| GET | `/api/v1/polls/{code}/results` | public | Counts and percentages |
| POST | `/api/v1/polls/{code}/votes` | public | Cast vote `{optionId}` |

Conventions: success is `{ data, meta? }`; errors are `{ error: { code, message, details? }, requestId }`. Every response has `X-Request-Id` and `X-API-Version`. Hosts authenticate with the session cookie or `Authorization: Bearer <access token>`.

The app never sends `owner_id` or `code`; the database fills them in.

## How the rules are enforced (in the database)

- One vote per browser per poll: `unique (poll_id, voter_id)`.
- Closed means closed: the vote policy only allows inserts while `polls.is_open`.
- Only a poll's host can change, close or delete it: row-level security with `auth.uid()`.
- Results come from the `poll_results` view (left join + `count(v.id)`), so an option with no votes shows 0.

**Honest limit:** one vote is per browser, not per person. Clearing cookies lets you vote again. A real election would need verified identities (for example one-time codes tied to an electoral roll).

## Deploy

Push to GitHub and import into Vercel. Add the two `NEXT_PUBLIC_` environment variables, deploy, then add the live URL to Supabase Auth, URL Configuration, Site URL.
