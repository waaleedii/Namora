# Acceptance checklist results

Source: `BUILD_PROMPT.md` §19. Recorded **7 December 2026** (Australia/Melbourne) on branch `cursor/namora-platform-scaffold-9521`.

Legend: **Pass** = implemented and gated in repo · **Blocked** = needs human / paid / external account · **Partial** = code present, live verification blocked.

## Legal / architecture

| Criterion                                                         | Result   | Notes                                                  |
| ----------------------------------------------------------------- | -------- | ------------------------------------------------------ |
| No transfer/payout/stored balance from platform; `LEGAL_MODEL.md` | **Pass** | Guard tests in `@namora/payments`; docs present        |
| Default direct charges + application fee; destination behind flag | **Pass** | `CHARGE_MODEL=direct` default                          |
| `PaymentProvider` + StripeConnectAU + PK stubs disabled           | **Pass** | Stubs throw `NotImplementedError`; `ENABLED_PROVIDERS` |
| No third-party brand marks in UI; name via config                 | **Pass** | Partner footer wording only                            |

## Merchant flow

| Criterion                                | Result      | Notes                                                                 |
| ---------------------------------------- | ----------- | --------------------------------------------------------------------- |
| Sign-up / sign-in / staff invite / roles | **Blocked** | Code + Edge Functions exist; needs linked Supabase (`NEEDS_HUMAN.md`) |
| Hosted onboarding + status → active      | **Blocked** | Needs Stripe Connect test platform                                    |
| Payments blocked until charges enabled   | **Pass**    | Enforced in Edge Functions (`charges_enabled` / suspend checks)       |

## Pay by link

| Criterion                                | Result      | Notes                                                  |
| ---------------------------------------- | ----------- | ------------------------------------------------------ |
| Create link; QR; WhatsApp/SMS/copy/share | **Partial** | Mobile + web UI shipped; live create needs Supabase    |
| Public pay page states                   | **Partial** | Demo + live paths; full state matrix needs backend     |
| Test card / decline / 3DS via webhook    | **Blocked** | Needs Stripe test keys + webhook listener              |
| Apple Pay / Google Pay + domain file     | **Partial** | Elements wired; domain association file is placeholder |

## Tap to Pay

| Criterion                                 | Result      | Notes                                                 |
| ----------------------------------------- | ----------- | ----------------------------------------------------- |
| Eligibility + §6.4 states unit-tested     | **Pass**    | `@namora/core` machine + mobile UI states             |
| Android simulated reader; iOS behind flag | **Pass**    | Dev-build docs; `TAP_TO_PAY_IOS_ENABLED`              |
| Transactions list channel `tap_to_pay`    | **Partial** | Edge insert sets channel; list UI demo until Supabase |

## After payment

| Criterion                                       | Result      | Notes                                              |
| ----------------------------------------------- | ----------- | -------------------------------------------------- |
| Transactions / refunds / receipts               | **Partial** | Web + Edge + receipt page; Resend logs without key |
| Read-only payouts; no withdraw                  | **Pass**    | UI copy + no withdraw control                      |
| Admin suspend / limits / audit / webhook replay | **Partial** | Routes + Edge; needs admin seed user               |
| Settings; PKR disabled for AU                   | **Pass**    | Schema supports PKR; AU UI keeps PK flows off      |

## Data and security

| Criterion                                  | Result      | Notes                                                         |
| ------------------------------------------ | ----------- | ------------------------------------------------------------- |
| Migrations + RLS tests                     | **Partial** | Migrations + SQL tests in repo; Docker/`supabase start` human |
| Rate limits 429; webhook tests             | **Partial** | Implemented in Edge; Stripe CLI human                         |
| Secret scan; `.env.example`; check-env     | **Pass**    | CI runs secret-scan                                           |
| CSP / headers; no card data to our servers | **Pass**    | Next headers; SAQ-A Elements/Terminal                         |

## Quality

| Criterion                          | Result   | Notes                                                           |
| ---------------------------------- | -------- | --------------------------------------------------------------- |
| `pnpm lint` / `typecheck` / `test` | **Pass** | Run on this branch                                              |
| Playwright smoke                   | **Pass** | Demo-mode smoke (`apps/web` `test:e2e`); live card path blocked |
| Docs §16 + `NEEDS_HUMAN.md`        | **Pass** | See README docs list                                            |

## Explicit blockers (`NEEDS_HUMAN.md`)

Stripe test account, Supabase project, Vercel, Resend, Apple Developer + Tap to Pay entitlement, Google Play, domain + Apple Pay association file, legal review, real-device Tap to Pay, live keys approval.
