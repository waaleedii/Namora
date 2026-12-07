# Decisions

Record of assumptions and deviations from `BUILD_PROMPT.md`. Prefer current official Stripe / Expo docs when they disagree with the prompt.

## 2026-12-07 — Replace WhatsApp flight bot with payments platform

The GitHub repo previously held a WhatsApp + Duffel flight booking bot. Per the Namora build prompt, that product is replaced by the software-only tap-to-pay / pay-by-link platform. Old `src/`, `test/`, and bot scripts are removed on this branch.

## 2026-12-07 — App name remains placeholder `Namora`

`APP_NAME`, `APP_SLUG`, `APP_BUNDLE_ID`, `APP_DOMAIN` live in `packages/config` and `.env.example` so a human can rebrand in one place.

## 2026-12-07 — Mobile stack locked to Expo React Native (dev builds)

Confirmed: merchant mobile app is **React Native via Expo with development builds** (`expo prebuild`, EAS Build). Not Expo Go. Not a non-RN stack. Terminal / Tap to Pay requires custom native modules (`@stripe/stripe-terminal-react-native`).

## 2026-12-07 — Expo SDK 58 + RN 0.88 for Terminal

Prompt asked for RN ≥ 0.83 + New Architecture. Chose **Expo SDK 58** / **React Native 0.88** / **React 19.3** so Terminal SDK constraints are met. Expo 58 defaults to New Architecture (`newArchEnabled` removed from typed `ExpoConfig`). Bundle id stays `com.example.namora` until a human picks final IDs.

## 2026-12-07 — Stripe Terminal RN 6.0.0 + Expo plugin options

Installed `@stripe/stripe-terminal-react-native@6.0.0` (peers: React ≥ 19.2, RN ≥ 0.83). Expo config plugin configured with `appDelegate: true` and `tapToPayCheck: true` plus permission strings from current Stripe docs (bare install without options throws `tapToPayCheck` TypeError). Connection uses `easyConnect({ discoveryMethod: 'tapToPay' })`. iOS real Tap to Pay stays behind `TAP_TO_PAY_IOS_ENABLED`; simulated reader is the default path.

## 2026-12-07 — Stripe API version pin

Pinned `STRIPE_API_VERSION=2026-11-18.endive` to match current `stripe` Node SDK (v23.2.0) default at build time. Prompt said “pin-to-current-version”; official docs win.

## 2026-12-07 — Charge model default `direct`

Destination charges remain behind `CHARGE_MODEL=destination` and stay off until legal advice (see `LEGAL_MODEL.md`).

## 2026-12-07 — Edge Function vendor sync

`pnpm run sync:functions` will copy/bundle `@namora/core` and `@namora/payments` into `supabase/functions/_shared/vendor` because Deno Edge Functions cannot import pnpm workspace packages directly. Phase 1 writes a stamp; Phase 5 completes the bundle + CI drift check.

## 2026-12-07 — Phase 1 package stubs

`apps/web`, `apps/mobile`, `packages/core`, `packages/payments`, and `packages/db` are scaffolded so Turborepo lint/typecheck/test/build pass. Full implementations follow phases 2–8.

## 2026-12-07 — StripeConnectAU account + charge model

- **Accounts:** try Accounts v1 `controller` properties first (hosted onboarding / full dashboard / Stripe requirement collection — closest to legacy Standard merchant-of-record). Fall back to `type: 'standard'` if controller creation fails on the platform account.
- **Charges:** default `CHARGE_MODEL=direct` with `stripeAccount` + `application_fee_amount`. Destination charges only when explicitly enabled.
- **Fees display:** provider fee rates are config/docs values, never hard-coded into UI copy as facts to merchants.
- **No** `transfers.create` / `payouts.create` in the adapter.
- **Terminal PaymentIntents:** Stripe API `2026-11-18.endive` / stripe-node 23.2.0 use `allowed_payment_method_types: ['card_present']` instead of legacy `payment_method_types` (prompt mentioned the latter; docs/SDK win).

## 2026-12-07 — Next.js 15 App Router web (Phase 6)

Web app uses Next.js 15.1.3 + React 19. Pay page mounts Payment Element + Express Checkout Element with `loadStripe(pk, { stripeAccount })` for direct charges. CSP allows Stripe.js domains from current docs. Apple Pay association file is a placeholder until a human downloads the real file. Without Supabase env, pay/receipt pages show safe demo content.

## 2026-12-07 — Edge Functions on Deno + esm.sh Stripe

Supabase Edge Functions import `stripe` via `esm.sh` (Deno). Workspace `packages/payments` uses Node `stripe@23.2.0`. Keep behaviour aligned; pin API version via `STRIPE_API_VERSION`. Shared payment status transitions are mirrored under `supabase/functions/_shared/vendor/payment-status.ts`.

## 2026-12-07 — Hand-maintained DB types until Supabase is linked

`packages/db/src/types.ts` mirrors `supabase/migrations`. After a human creates/links a Supabase project, regenerate with `supabase gen types typescript` and replace the hand file. RLS SQL tests need `supabase start` (Docker) — flagged in `NEEDS_HUMAN.md`.

## 2026-12-07 — Web anti-slop redesign (Hallmark + Unslop)

User named Hallmark → full redesign of marketing / auth / pay / shared tokens kept wiring. Direction locked in root `design.md` and `internal/design-brief.md`: shop-floor calm, warm stone paper, **eucalyptus** accent (not purple; Coral deal’s coral accent waived to avoid terracotta cliché), Instrument Sans + Newsreader + JetBrains Mono tabular money. Signature: phone-as-terminal hero + huge pay amounts. Dashboard gets quiet sidebar chrome. Kits used: Hallmark Floor + Coral craft, Unslop passes, Hairline-inspired phone figure in CSS (no package dep). Astryx not required for this pass. **21st.dev skipped** — no API key stored in repo; optional Cursor secret `API_KEY_21ST` only if already configured.
