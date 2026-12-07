# Testing

## Commands

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm run secret-scan
pnpm run check-env -- --surface=root   # needs filled .env
```

## Layers (as phases land)

| Layer      | Tool             | Notes                                                                |
| ---------- | ---------------- | -------------------------------------------------------------------- |
| Unit       | Vitest           | money, fees, machines, FakeProvider, no-transfer guard               |
| Provider   | Vitest + mocks   | Stripe integration only with `sk_test_` + `RUN_STRIPE_INTEGRATION=1` |
| RLS        | pgTAP / SQL      | tenant isolation                                                     |
| Webhooks   | Stripe CLI       | signature, idempotency, out-of-order                                 |
| E2E web    | Playwright       | Demo smoke in CI; live cards need Stripe + Supabase                  |
| Tap to Pay | Simulated reader | real devices = human checklist                                       |

```bash
pnpm --filter @namora/web exec playwright install chromium
pnpm --filter @namora/web test:e2e
```

## Mobile (Expo development builds)

Tap to Pay is **not** available in Expo Go. Use a development client:

```bash
cd apps/mobile
pnpm exec expo prebuild
pnpm exec expo run:android   # or run:ios on macOS
# or: eas build --profile development --platform android|ios
pnpm exec expo start --dev-client
```

Env: copy root `.env.example` values into the shell / EAS secrets (`EXPO_PUBLIC_*`, `TAP_TO_PAY_IOS_ENABLED`, `EAS_PROJECT_ID`).

## Tap to Pay checklist (development build + simulated reader)

1. Cold start → How to Tap education → location permission prompt.
2. Simulated reader connects (`EXPO_PUBLIC_TERMINAL_SIMULATED=true` or iOS with `TAP_TO_PAY_IOS_ENABLED=false`).
3. Enter amount → awaiting tap → success (test amounts ending `00`).
4. Decline path / cancel mid-collect.
5. Airplane mode → offline banner; payment link CTA.
6. Deny location → permissions_needed screen.
7. Android: `onDidUpdateRequirementsAvailable` advisory banner when SDK reports upcoming OS/SDK needs.
8. iOS real path remains off until entitlement + `TAP_TO_PAY_IOS_ENABLED=true` (see `docs/APPLE_TAP_TO_PAY.md`).
9. Physical test cards only on real devices; `.03` amounts for PIN where supported.

## Manual checklists

- Wallets (Apple Pay / Google Pay) cannot be fully automated.
