---
name: design-system
description: Vaultly's design tokens, component inventory, and UI conventions (color, type, spacing, motion, accessibility). Load before building or editing any page, component, or marketing section in this repo, so styling stays consistent instead of inventing a new button/card/color per page.
---

# Vaultly design system

Vaultly's visual reference points are Apple, Linear, Notion, and automotive dashboards:
clean, generous whitespace, huge confident typography, restrained motion, beautiful item
cards. It should never look like a generic admin dashboard template, and the homepage
should never be more animation than substance.

All tokens live in `src/app/globals.css` (Tailwind v4 `@theme`, CSS-first — there is no
`tailwind.config.*`). Read that file for the exact values. This skill explains how to use
them, not what the hex codes are.

## Rule 1: tokens only, no one-off values

Never write a raw hex color, arbitrary shadow, or arbitrary border-radius in a component.
If the token you need doesn't exist, add it to `globals.css` (and its dark-mode
counterpart) rather than inlining a value. Every color token has a light value in `:root`
and a dark value under `@media (prefers-color-scheme: dark)` — always add both.

Available token groups (Tailwind utilities generated automatically from each):
- Surfaces: `paper` (page background), `paper-raised` (cards), `paper-sunken` (wells/hover)
- Text: `ink` (primary), `ink-soft` (secondary), `ink-faint` (placeholder/meta)
- Borders: `border`, `border-strong`
- Brand accent: `brand`, `brand-hover`, `brand-soft`, `brand-ink` (text-on-brand)
- Status (used only for ownership health, never for brand/decoration): `good`/`good-dot`/`good-soft`,
  `warn`/`warn-dot`/`warn-soft`, `bad`/`bad-dot`/`bad-soft`, `neutral-status`/`neutral-dot`/`neutral-soft`
- Elevation: `shadow-card`, `shadow-raised`
- Radius: `radius-card` (1.25rem, cards/modals), `radius-control` (0.625rem, buttons/inputs)
- Motion: `ease-out-smooth`, `animate-fade-up`

The three status colors (green/amber/red) are reserved for ownership health signals —
warranty, registration, maintenance, recall status. Never reuse them decoratively; that's
what the brand accent is for.

## Rule 2: use the primitives in `src/components/ui/`, extend them, don't fork them

`Button`/`LinkButton`, `Card`/`CardHeader`/`CardBody`, `Badge`, `StatusDot`, `ProgressRing`,
`Input`/`Textarea`/`Select`/`Field`, `Container`. If a page needs a button, use `Button` or
`buttonClasses()` — don't hand-write a new `<button className="...">` with bespoke styling.
If an existing primitive doesn't support what you need, add a variant to it instead of
creating a parallel component.

Category icons come from `CATEGORY_ICON` / `CATEGORY_LABEL` in `src/lib/categories.ts`
(lucide-react) — don't pick a new icon library or invent emoji-based icons.

## Rule 3: typography

Font is the system stack (`--font-sans`, defined once in `globals.css`) — we deliberately
do not load a webfont, so no network dependency at build or runtime. Bigness comes from
scale and weight, not from a fancy typeface:

- Marketing hero: `text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight`
- Section headings: `text-3xl sm:text-4xl font-semibold tracking-tight`
- Card/page titles: `text-xl sm:text-2xl font-semibold`
- Body: `text-base text-ink-soft leading-relaxed`
- Meta/labels: `text-xs uppercase tracking-wide text-ink-faint`

Use `font-semibold`, not `font-bold`, for headings — bold reads heavy against this much
whitespace. Keep line length readable (`max-w-prose` / `max-w-2xl` for body copy blocks).

## Rule 4: spacing and layout

Wrap page content in `<Container>` (max-w-6xl, responsive padding) rather than repeating
max-width/padding per page. Prefer generous section spacing (`py-20 sm:py-28` between
marketing sections; `py-10 sm:py-14` between dashboard sections) over tightly packed
blocks — whitespace is a feature here, not wasted space. Cards use `CardBody` (24px/`p-6`)
padding by default; don't shrink it to fit more in.

## Rule 5: motion is a seasoning, not the dish

Use `motion/react` (the renamed Framer Motion) for: page-entry fades on marketing sections
(`animate-fade-up` utility or a matching `motion.div` variant), hover/tap feedback on
interactive cards, and the health-score ring's stroke animation (already built into
`ProgressRing`). Durations: 150–250ms for hover/interaction feedback, 400–600ms for
entrance animation, using `var(--ease-out-smooth)`.

Do not: animate on every scroll, add parallax, animate text character-by-character, or
make the homepage hero more motion than message. Respect
`prefers-reduced-motion` — already handled globally in `globals.css`; don't bypass it with
inline animations that ignore the media query.

Three.js / React Three Fiber is intentionally not part of the stack yet. If a future
ownership-visualization feature justifies it, introduce it scoped to that one feature, not
as a global dependency.

## Rule 6: accessibility

- Every interactive element needs a visible focus state — the primitives already have
  `focus-visible:ring-2 focus-visible:ring-brand`; don't remove it.
- Status color is never the only signal — `StatusDot` carries an `aria-label` naming the
  state; status rows must also show the text label/detail, not just a colored dot.
  Maintain 4.5:1 text contrast against `paper`/`paper-raised` for both light and dark tokens
  when adding new ones.
- Forms use `Field` (label + hint/error) so every input has a real `<label>`.

## Rule 7: item cards and the "digital twin" feel

An item's detail page is the product's signature surface — it should feel like opening a
digital twin of the physical object, not a database record view: hero photo (or a large
category icon on brand-soft background when no photo exists), name + brand/model, ownership
duration, the health `ProgressRing`, then status rows, documents, and timeline arranged
around it. Keep this page's hero above the fold on desktop; don't bury the health score.
