# Needs human

Running list of manual, paid, or approval steps. The agent must not do these. Companion summary: `docs/HANDOFF.md`.

## Blockers for live / store / paid actions

- [ ] **Pick final app name, domain, and bundle IDs** — placeholders are `Namora`, `app.example.com`, `com.example.namora` via `APP_NAME` / `@namora/config`.
- [ ] **Create a free Stripe account in test mode** — enable Connect (Australia platform profile). Do **not** activate live mode or share live keys until explicitly approved. Provide `sk_test_…`, `pk_test_…`, and webhook signing secrets for local/CI.
- [ ] **Create Supabase project (free tier)** — supply URL, anon key, service role (server only). Link CLI / run migrations when ready. Until then, migrations live in `supabase/migrations/` and types in `packages/db` are hand-maintained; regenerate with `supabase gen types typescript` after link.
- [ ] **Run local `supabase start`** (Docker) to execute pgTAP/RLS tests in `supabase/tests/` against a real Postgres.
- [ ] **Create private GitHub repo `namorapayments` under `waaleedii`** — Cursor’s `gh` GitHub App token cannot `createRepository` (`Resource not accessible by integration`). Interim code: public branch [`namorapayments-main`](https://github.com/waaleedii/Namora/tree/namorapayments-main) on `waaleedii/Namora`.
  - **Click path:** GitHub → signed in as `waaleedii` → top-right **+** → **New repository** → Repository name `namorapayments` → **Private** → leave “Add a README” unchecked (empty) → **Create repository**. Then tell the agent; it will `git remote add` + push Origin `main` (no force unless the repo is empty/unrelated).
- [ ] **Create Vercel project (free tier)** — import repo, root `apps/web`, set env vars. Custom domain only after domain purchase/pointing is approved. (Agent can create a Hobby project via Vercel MCP; Origin Git linking still needs Origin connected in team Git settings.)
- [ ] **Resend account + verified sending domain** — for receipt email; until then code logs receipts in test mode.
- [ ] **Apple Developer Program (US$99/year)** — required for Tap to Pay on iPhone and App Store. See `docs/APPLE_TAP_TO_PAY.md`.
- [ ] **Request Tap to Pay on iPhone development entitlement** from Apple (`com.apple.developer.proximity-reader.payment.acceptance`). Agent keeps iOS Tap to Pay behind `TAP_TO_PAY_IOS_ENABLED=false`.
- [ ] **Later: Tap to Pay distribution entitlement** after internal testing.
- [ ] **Google Play developer account (US$25 one-time)** — for Android distribution. Data Safety draft is in `docs/RUNBOOK.md`.
- [ ] **Legal review** — fintech lawyer on money flow, terms, privacy, GST on application fees. Not legal advice from this repo. See `docs/LEGAL_MODEL.md`.
- [ ] **Real-device Tap to Pay testing** — supported iPhone (after entitlement) and Android 13+ NFC device; physical test cards.
- [ ] **Buy/point production domain** — only when approved; needed for Apple Pay domain verification on the public pay page.
- [ ] **Replace Apple Pay domain association placeholder** at `apps/web/public/.well-known/apple-developer-merchantid-domain-association` with the real file from the payment partner Dashboard, then register the domain for the platform and each connected account.
- [ ] **Live Stripe keys / Connect live activation** — never without explicit human approval (`ALLOW_LIVE_KEYS`).
- [ ] **EAS Project ID** — set `EAS_PROJECT_ID` for cloud builds after creating an Expo/EAS project.
- [ ] **Pakistan provider agreements** — before enabling any `*_pk` id in `ENABLED_PROVIDERS` (see `docs/PAKISTAN_ADAPTERS.md`).

## Notes

- Stripe **test mode only** until a human says otherwise.
- Expo mobile app uses **development builds** (not Expo Go) because `@stripe/stripe-terminal-react-native` needs custom native code.
- Acceptance matrix with Pass / Partial / Blocked: `docs/ACCEPTANCE.md`.
