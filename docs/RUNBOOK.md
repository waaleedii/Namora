# Runbook

## Local quickstart (after Phase 1)

```bash
pnpm install
cp .env.example .env   # fill test-mode values when available
pnpm lint && pnpm typecheck && pnpm test
```

## Mobile (merchant app)

```bash
cd apps/mobile
pnpm exec expo prebuild                 # generates ios/ + android/ (gitignored)
eas build --profile development --platform android
eas build --profile development --platform ios
pnpm exec expo start --dev-client
```

Profiles in `apps/mobile/eas.json`: `development` (dev client, internal), `preview`, `production`. Do not use Expo Go for Terminal / Tap to Pay.

## Deploy (human-gated)

- **Vercel:** import repo, root `apps/web`, set server env, preview deployments. Custom domain only after approval.
- **Supabase:** `supabase start` locally; `supabase db push` / function deploy after project link. Secrets via `supabase secrets set`.
- **EAS:** profiles `development` | `preview` | `production`. Dev client for Terminal SDK. `eas submit` is manual.

## Rotate keys

1. Create new test (or approved live) keys in the provider dashboard.
2. Update Vercel / Supabase / EAS secrets.
3. Redeploy Edge Functions and web.
4. Replay failed webhooks if needed (Stripe Dashboard or admin replay).

## Webhook replay

Documented script (Phase 5): `scripts/stripe-listen.sh` forwards to local `webhook-stripe`. Admin UI can re-process stored events without creating transfers/payouts.

## Store listing drafts

Privacy / terms / refunds / support pages are templates needing legal review (`/privacy`, `/terms`, `/refunds`, `/support`).

### Google Play Data Safety form (draft)

Use placeholder app name only — no third-party payment marks in store text.

| Data type            | Collected?                                  | Shared?                             | Purpose                    | Notes                   |
| -------------------- | ------------------------------------------- | ----------------------------------- | -------------------------- | ----------------------- |
| Email                | Yes (account)                               | With payment partner for onboarding | Account                    | Merchant staff accounts |
| Name / business name | Yes                                         | With payment partner                | Account / fraud prevention |                         |
| Phone (optional)     | If merchant enters customer phone on a link | No (unless merchant shares)         | App functionality          | Minimise                |
| Approximate location | Yes on mobile during Tap to Pay             | With payment partner SDK            | Payments                   | Required by Terminal    |
| Device / diagnostics | Optional crash logs if Sentry approved      | Vendor                              | Analytics / stability      | Off by default          |
| Financial info       | No PAN/CVC on our servers                   | N/A — partner Elements/Terminal     | Payments                   | SAQ-A                   |
| Photos / files       | Optional logo upload                        | Stored in Supabase Storage          | App functionality          | Merchant-controlled     |

Encryption in transit: yes (HTTPS). Deletion request: soft-delete flow in settings (retention for tax/disputes **TODO(UNKNOWN)** — operator sets policy).

## Playwright smoke

```bash
pnpm --filter @namora/web exec playwright install chromium
pnpm --filter @namora/web test:e2e
```

Live card / webhook e2e remains human-gated (Stripe test keys + local Supabase).
