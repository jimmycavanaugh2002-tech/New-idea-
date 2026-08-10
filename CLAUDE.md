@AGENTS.md

# Vaultly

A personal ownership management platform — "Everything you own. Nothing you forget."
Users track possessions (vehicles, electronics, appliances, tools...) and Vaultly tells
them what needs attention: warranty expirations, registration renewals, maintenance due
dates, recalls. See `README.md` for the full product framing and roadmap.

## Stack

- Next.js 16 (App Router, TypeScript, Turbopack), React 19
- Tailwind CSS v4 (CSS-first tokens, no `tailwind.config`) — see the `design-system` skill
- Prisma 6 + SQLite for dev (swap `DATABASE_URL` to Postgres/MySQL for production)
- Auth: hand-rolled signed-cookie sessions (`jose`) + `bcryptjs`, following the pattern in
  the official Next.js auth guide — no NextAuth/Auth.js dependency
- `@anthropic-ai/sdk` (Claude) for the item scanner and the ownership assistant, both of
  which degrade gracefully to manual entry / a "not configured" message when
  `ANTHROPIC_API_KEY` is unset
- Vitest for unit tests (pure logic in `src/lib`), Playwright for e2e smoke tests

## Commands

```bash
npm run dev          # start dev server
npm run build         # production build
npm run typecheck     # tsc --noEmit
npm run lint           # eslint
npm test               # vitest run (unit tests)
npm run e2e             # playwright test
npm run db:migrate    # prisma migrate dev
npm run db:seed        # seed demo user (demo@vaultly.app / vaultly-demo) + 3 items
npm run db:studio      # prisma studio
```

## Architecture

```
prisma/schema.prisma       Data model: User, Item, Warranty, OwnershipTask, Document, TimelineEvent
src/lib/db.ts               Prisma client singleton
src/lib/ownership.ts         Pure domain logic: health score, status rows, "what am I forgetting"
                            (this is the core of the product — keep it pure and tested)
src/lib/auth/               session.ts (jose sign/verify), dal.ts (verifySession/getCurrentUser)
src/lib/ai/                  Claude client + item extraction + assistant, both key-gated
src/app/actions/             Server Actions for mutations (signup, items, tasks, documents)
src/app/api/ai/               Route handlers for the two AI features (need fetch/streaming, not forms)
src/components/ui/            Design-system primitives — see the design-system skill before adding to these
proxy.ts                     Route protection (Next.js 16 renamed middleware.ts -> proxy.ts)
```

## Conventions

- This is Next.js 16: the file is `proxy.ts`, not `middleware.ts`; route `params`/`searchParams`
  are `Promise`s and must be `await`ed. Cache Components (`cacheComponents: true`) is **not**
  enabled — we're on the previous/stable caching model, so `cookies()`/`headers()` opt a route
  into dynamic rendering the same way they did in Next 15, no mandatory `Suspense` wrapping.
- Prefer Server Actions (`src/app/actions/*`) for mutations over hand-written API routes. Only
  the AI endpoints are route handlers, since they're called from client components.
- All authorization checks happen in the Data Access Layer (`src/lib/auth/dal.ts`) and are
  re-checked in every Server Action / route handler that touches user data — never trust a
  client-side check alone. `proxy.ts` only does optimistic redirects.
- Domain logic (health scoring, status thresholds, "what am I forgetting") lives in
  `src/lib/ownership.ts` as pure functions and is unit-tested. Don't inline this logic in
  components.
- Don't invent one-off colors, shadows, or radii in components — use the tokens in
  `src/app/globals.css` / the `design-system` skill.

## Deliberately deferred (see README roadmap)

Stripe billing, household sharing, resale-report PDF export, emergency-mode data export,
real NHTSA recall lookups, and cost analytics are **not** implemented — the free/paid plan
field exists on `User` and is enforced (25-item cap on FREE) but there's no checkout flow.
Don't half-build these; extend them deliberately when they're actually being picked up.
