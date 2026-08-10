# Vaultly

**Everything you own. Nothing you forget.**

Vaultly is a personal ownership platform — not another warranty tracker. You add the
things you own (a car, a laptop, a fridge, anything expensive), and Vaultly tells you
what actually needs your attention: warranties about to expire, registration renewals,
maintenance coming due, open recalls. Every item gets a digital-twin page with its own
ownership timeline, documents, and health score, and an AI assistant can answer
questions about your stuff grounded in your real data.

## What's built

This is the MVP described in the product brief — the tight version, not the whole
roadmap:

- **Auth** — email/password signup and login, signed HttpOnly session cookies
- **Universal item scanner** — photograph a receipt or product and Claude (vision)
  extracts name, brand, price, date, retailer, and a plausible warranty length; degrades
  gracefully to a manual form when no API key is configured
- **Ownership dashboard** — every item as a card with a live health score
- **"What am I forgetting?"** — a cross-item panel surfacing everything that needs
  attention, most urgent first
- **Item detail ("digital twin")** — hero, health ring, warranty/registration/
  maintenance/recall status rows, documents, full timeline, an AI-generated "What
  should I know?" summary
- **AI ownership assistant** — ask questions about anything in your vault; answers are
  grounded only in your stored data, never invented
- **Resale-ready report** — a clean, printable ownership report per item (purchase
  info, warranty, service history, documents) — "Prepare for sale," in lite form
- **Free / Plus / Lifetime plans** — the 25-item Free cap is enforced; Plus/Lifetime
  billing isn't wired up yet (see [Roadmap](#deliberately-not-built-yet))

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 ·
Prisma 6 + SQLite (swap to Postgres for production) · `jose`-signed session cookies +
`bcryptjs` (no Auth.js dependency) · `@anthropic-ai/sdk` (Claude) for the scanner and
assistant · `motion` for the handful of intentional animations · Vitest (unit) +
Playwright (e2e).

See `CLAUDE.md` for the architecture map and conventions, and
`.claude/skills/design-system/SKILL.md` for the design tokens and UI rules.

## Getting started

```bash
npm install
cp .env.example .env        # defaults already work for local dev
npm run db:migrate          # create the SQLite database
npm run db:seed             # demo user + 3 example items
npm run dev
```

Open http://localhost:3000. Sign in with the seeded demo account
(`demo@vaultly.app` / `vaultly-demo`), or click **Try the live demo** on the login page.

### Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | `file:./dev.db` for local dev; a Postgres/MySQL URL in production |
| `SESSION_SECRET` | Yes | Signs session cookies. Generate with `openssl rand -base64 32` |
| `ANTHROPIC_API_KEY` | No | Enables the AI scanner and assistant. Without it, item entry falls back to the manual form and the assistant explains how to enable itself — nothing breaks |

### Scripts

```bash
npm run dev            # dev server
npm run build           # production build
npm run start            # run the production build
npm run typecheck        # tsc --noEmit
npm run lint               # eslint
npm test                    # vitest run — unit tests for the ownership/health engine
npm run e2e                  # playwright — marketing page + full signup-to-item golden path
npm run db:studio             # browse the database
```

## Architecture notes

- **Domain logic is pure and tested.** Ownership health scoring, status thresholds, and
  "what am I forgetting" all live in `src/lib/ownership.ts` as pure functions with no
  I/O — see `src/lib/ownership.test.ts`. The AI assistant reuses this same engine for
  its answers rather than letting the model compute status itself, so its answers can't
  drift from what the dashboard shows.
- **AI is additive, not load-bearing.** Every feature that touches Claude
  (`src/lib/ai/`) checks for `ANTHROPIC_API_KEY` and returns a typed "not configured"
  result instead of failing — the product is fully usable, and fully demoable, with
  zero external API keys.
- **Documents and photos are stored as data URLs** in SQLite for this MVP — no S3/Blob
  dependency to stand up for a first deploy. Fine at demo scale; swap for object storage
  before scaling up (see below).
- **Server Actions over hand-rolled API routes** for mutations; the two AI features are
  route handlers (`src/app/api/ai/*`) since they're called from client components. Every
  mutation re-checks ownership/auth server-side — `proxy.ts` (Next 16's renamed
  `middleware.ts`) only does optimistic redirects, never the real authorization check.

## Deploying

Any Node host works; this was built with Vercel in mind. Point `DATABASE_URL` at a
real Postgres instance (Vercel Postgres, Neon, Supabase, etc.) rather than SQLite —
run `npx prisma migrate deploy` against it once, set `SESSION_SECRET` and (optionally)
`ANTHROPIC_API_KEY` as environment variables, and deploy. `npm run build` doesn't touch
the database, so it's safe to build before migrations run.

## Deliberately not built yet

Shipping a tight MVP first was the point — these are the pieces intentionally left for
later, not oversights:

- Stripe billing for Plus/Lifetime (the plan field and item-cap enforcement exist; there's no checkout)
- Household mode (shared vault across multiple people)
- Full Emergency Mode (a dedicated insurance-focused export flow — the resale report covers similar ground for a single item today)
- Real NHTSA recall lookups (recalls are entered manually today, same as any other task)
- Cost analytics / spend tracking over time (a Plus-tier feature)
- Object storage for documents/photos (currently data URLs in SQLite)
- Sentry / production error monitoring

## Testing

- `npm test` — Vitest unit tests, focused on the ownership/health-scoring engine
  (thresholds, mileage vs. date logic, sorting, edge cases).
- `npm run e2e` — Playwright: the marketing page, and a full golden path (sign up → add
  an item → watch its status update live → dashboard → assistant → sign out).
- `.github/workflows/ci.yml` runs typecheck, lint, unit tests, a dependency audit, the
  production build, and the e2e suite against that build on every push/PR. Dependabot
  is configured for weekly npm and Actions updates.
