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

## Quickstart

```bash
pnpm install
cp .env.example .env
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Fill `.env` with Stripe **test** keys and Supabase values when a human creates those projects (`NEEDS_HUMAN.md`). `pnpm run check-env` refuses live `sk_live_` keys by default.

## Repo layout

See `BUILD_PROMPT` / plan: `apps/web`, `apps/mobile`, `packages/{config,core,payments,db}`, `supabase/`.

## Docs

- `docs/LEGAL_MODEL.md` — money flow constraints
- `docs/DECISIONS.md` — assumptions and doc deviations
- `docs/SECURITY.md`, `docs/RUNBOOK.md`, `docs/TESTING.md`
- `docs/APPLE_TAP_TO_PAY.md` — manual Apple entitlement steps
- `docs/PAKISTAN_ADAPTERS.md` — stubs only
- `docs/ACCEPTANCE.md` — §19 checklist results
- `docs/openapi.yaml` — Edge Function HTTP overview
- `docs/SCHEMA.md` — ER diagram
- `NEEDS_HUMAN.md` — paid / live / store actions

## Web e2e smoke

```bash
pnpm --filter @namora/web exec playwright install chromium
pnpm --filter @namora/web test:e2e
```

## Hard rules

- Stripe **test mode only** until a human approves live keys.
- No raw card data on our servers.
- No platform-held balances, transfers, or payouts in the default configuration.
