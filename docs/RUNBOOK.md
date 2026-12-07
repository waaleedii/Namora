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

Privacy / terms / refunds / support pages are templates needing legal review. Data Safety form draft: TODO in Phase 10.
