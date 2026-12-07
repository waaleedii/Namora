# Security

## Principles (SAQ-A posture)

- Never store or log PAN, CVC, expiry, or full payment tokens. Card entry only via provider hosted page, Payment Element, or Terminal SDK.
- Never commit real secrets. `.env.example` placeholders only. `pnpm run secret-scan` runs in CI.
- `scripts/check-env.ts` refuses `sk_live_` unless `ALLOW_LIVE_KEYS=true` (human-approved).
- Supabase RLS enforces tenant isolation. Service role key is server/Edge only — never in `NEXT_PUBLIC_*` or the mobile bundle.
- Webhooks: verify signatures; idempotent event processing; unknown events stored as ignored; no secret echo in errors.
- Rate limits on public/sensitive Edge endpoints return `429` with `Retry-After`.
- Audit log is append-only (inserts via functions only).
- CSP and security headers on the Next.js app (`apps/web/next.config.ts`).
- Input hardening: Zod schemas, amount bounds (min A$1.00), unguessable public tokens, bearer JWT auth on Edge Functions, CORS allow-list.

## Privacy

- Minimise stored customer data (name/phone/email only if the merchant enters it).
- Australian Privacy Act 1988 may apply to the operator — **confirm with counsel** (not legal advice).
- Pakistan identity data (CNIC) is out of scope for the AU product and must never be collected by the platform.

## Threat model

| Threat                        | Mitigation                                                                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Pay-link token guessing       | High-entropy tokens (`packages/core` token generator); single-use + expiry; rate limits on `pay-session-create` / public view                    |
| Replayed webhook              | Signature + timestamp tolerance; idempotency table keyed by provider event id                                                                    |
| IDOR on payments / links      | RLS by merchant membership; Edge Functions re-check membership after JWT verify                                                                  |
| Privilege escalation by staff | Roles (`owner` / `staff` / platform admin); sensitive actions owner- or admin-only                                                               |
| Refund abuse                  | Role checks, per-merchant rate limits, idempotency keys, webhook truth for final status                                                          |
| XSS on pay page               | CSP (`script-src` / `frame-src` / `connect-src` limited to self + payment partner domains); React escaping; no third-party analytics on pay page |
| Supply-chain risk             | Lockfile + CI; pinned Stripe API version; secret scan; no live keys in repo                                                                      |
| Offline Tap to Pay misuse     | Tap requires internet; Terminal SDK rules; reconcile via webhooks + cron                                                                         |
| Admin fund movement           | Admin UI suspend/limits/replay only; guard tests forbid transfer/payout create on platform                                                       |
| Secrets in client bundles     | Only publishable key + Supabase anon on web/mobile; secrets in Vercel / Edge Function env                                                        |

## Headers (web)

- `Content-Security-Policy`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `X-Frame-Options: DENY`
- `Permissions-Policy` (camera/mic/geo disabled on web)

## Accessibility (baseline)

- Semantic headings and labels on forms; large tap targets in mobile UI (`minHeight` 48).
- Pay page and marketing use high-contrast tokens from `@namora/config`.
- Playwright smoke asserts `html[lang]` and primary landmark content.
- Deeper WCAG AA audit remains an operator checklist item before store launch.
