# Handoff summary

Built end-to-end from `BUILD_PROMPT.md` on branch `cursor/namora-platform-scaffold-9521` (PR against the existing GitHub repo). App placeholder name: **Namora**. Stripe **test mode only**.

## What was built

| Area                                                   | Location                               | Status                                          |
| ------------------------------------------------------ | -------------------------------------- | ----------------------------------------------- |
| Monorepo, CI, env guards                               | root, `.github/workflows/ci.yml`       | Done                                            |
| Postgres migrations, RLS, seed, SQL tests              | `supabase/`                            | Done (needs Docker/`supabase start` to execute) |
| Core money/fees/tokens/machines/schemas                | `packages/core`                        | Done                                            |
| `PaymentProvider`, FakeProvider, StripeConnectAU       | `packages/payments`                    | Done                                            |
| Edge Functions (onboarding → webhook, terminal, admin) | `supabase/functions`                   | Done                                            |
| Next.js merchant + pay + admin + legal                 | `apps/web`                             | Done (demo mode without Supabase)               |
| Expo RN merchant app (dev builds)                      | `apps/mobile`                          | Done                                            |
| Tap to Pay UI + Terminal SDK + simulated reader        | `apps/mobile/app/(app)/tap`            | Done                                            |
| Pakistan stubs                                         | `packages/payments/src/pakistan-stubs` | Done (throw `NotImplementedError`)              |
| Hardening docs + Playwright smoke                      | `docs/`, `apps/web/e2e`                | Done                                            |

## What was stubbed / demo-only

- Pakistan providers (`safepay_pk`, `payfast_pk`, `jazzcash_pk`, `raast_pk`) — stubs only; disabled by `ENABLED_PROVIDERS`.
- Apple Pay domain association file — placeholder until human downloads the real file.
- Mobile/web transaction lists and Tap to Pay without configured Supabase — demo paths.
- Receipt email — logs when Resend is unset.
- iOS real Tap to Pay — behind `TAP_TO_PAY_IOS_ENABLED` (default false); simulated reader used.

## Blocked on a human

See `NEEDS_HUMAN.md`: Stripe test Connect, Supabase, Vercel, Resend, Apple Developer + Tap to Pay entitlements, Google Play, domain + Apple Pay registration, legal review, real-device testing, live keys.

## Unknowns (`TODO(UNKNOWN)`)

- AU payments licensing reform status newer than research cutoff; GST on application fees; payout timing claims; data retention period.
- Apple Tap to Pay entitlement / App Store approval timing.
- Whole-of-market AU Tap to Pay fees beyond research Page; Whop/Adyen/Payoneer in-person fees.
- Pakistan: Easypaisa fees; PayFast MDR; Safepay/PayFast/JazzCash split-payout legality for a software platform; Safepay payout endpoint use without fund-holder status.
- New London Travel MoRA / DTS Punjab licences (not verified).

## Operator next steps (order)

1. Create Stripe **test** Connect (AU) + Supabase free project; fill `.env`; `supabase db push` + deploy functions; `pnpm run sync:functions` as needed.
2. Run `pnpm run check-env`, seed, Stripe CLI webhook forward (`scripts/stripe-listen.sh`).
3. Deploy web on Vercel (preview); EAS development builds for Android (and iOS simulator/dev client).
4. Complete Apple entitlement path before flipping `TAP_TO_PAY_IOS_ENABLED`.
5. Legal review of `docs/LEGAL_MODEL.md` and legal page templates before any live keys.
