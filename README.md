# Namora

Software-only **tap-to-pay** and **pay-by-link** for small shops (Australia first). Merchants are sellers of record on Stripe Connect; the platform never holds funds.

> Placeholder name: change `APP_NAME` in `packages/config` / `.env`.

## Stack

| Area     | Choice                                                   |
| -------- | -------------------------------------------------------- |
| Monorepo | pnpm workspaces + Turborepo, TypeScript strict           |
| Mobile   | **Expo (React Native) development builds** — not Expo Go |
| Web      | Next.js App Router                                       |
| Backend  | Supabase (Postgres, Auth, RLS, Edge Functions)           |
| Payments | Stripe Connect AU (test mode) behind `PaymentProvider`   |

## Quickstart (~10 minutes locally)

```bash
pnpm install
cp .env.example .env          # leave placeholders for offline demo; fill test keys when ready
pnpm lint && pnpm typecheck && pnpm test
pnpm build
pnpm --filter @namora/web exec playwright install chromium
pnpm --filter @namora/web test:e2e
pnpm --filter @namora/web dev     # http://127.0.0.1:3000 — marketing + demo pay page
```

Mobile (development build — **not** Expo Go):

```bash
cd apps/mobile
pnpm exec expo prebuild
# eas build --profile development --platform android|ios
pnpm exec expo start --dev-client
```

`pnpm run check-env` refuses live `sk_live_` keys unless `ALLOW_LIVE_KEYS=true`. Human-gated accounts and secrets: `NEEDS_HUMAN.md`.

## Repo layout

```
apps/web          Next.js merchant dashboard, pay page, admin
apps/mobile       Expo RN merchant app + Tap to Pay
packages/config   APP_NAME + design tokens
packages/core     money, fees, tokens, state machines, Zod
packages/payments PaymentProvider, StripeConnectAU, Pakistan stubs
packages/db       hand-maintained DB types until Supabase link
supabase/         migrations, RLS tests, Edge Functions
docs/             legal, security, runbook, acceptance, handoff
```

## Docs

- `docs/HANDOFF.md` — what shipped, stubs, blockers, Unknowns
- `docs/ACCEPTANCE.md` — §19 checklist results
- `docs/LEGAL_MODEL.md`, `docs/DECISIONS.md`, `docs/SECURITY.md`
- `docs/RUNBOOK.md`, `docs/TESTING.md`, `docs/SCHEMA.md`, `docs/openapi.yaml`
- `docs/APPLE_TAP_TO_PAY.md`, `docs/PAKISTAN_ADAPTERS.md`
- `NEEDS_HUMAN.md` — paid / live / store actions

## Hard rules

- Stripe **test mode only** until a human approves live keys.
- No raw card data on our servers (SAQ-A: Elements / Terminal only).
- No platform-held balances, transfers, or payouts in the default configuration.
