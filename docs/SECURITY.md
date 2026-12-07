# Security

## Principles

- Never store or log PAN, CVC, expiry, or full payment tokens. Card entry only via provider hosted page, Payment Element, or Terminal SDK.
- Never commit real secrets. `.env.example` placeholders only. `pnpm run secret-scan` runs in CI.
- `scripts/check-env.ts` refuses `sk_live_` unless `ALLOW_LIVE_KEYS=true` (human-approved).
- Supabase RLS enforces tenant isolation (Phase 2). Service role key is server/Edge only.
- Webhooks: verify signatures; idempotent event processing; unknown events stored as ignored.
- Rate limits on public Edge endpoints return 429.
- Audit log is append-only.
- CSP and security headers on the Next.js app (Phase 6).

## Threat notes (expand in Phase 10)

- Pay-link token entropy and single-use / expiry.
- Staff role separation (owner vs staff).
- Admin actions never move funds.
- Offline Tap to Pay: follow Terminal SDK rules; reconcile via webhooks + cron.
