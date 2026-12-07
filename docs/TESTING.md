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
| E2E web    | Playwright       | test cards 4242… / 4000…0002 / 3DS                                   |
| Tap to Pay | Simulated reader | real devices = human checklist                                       |

## Manual checklists

- Wallets (Apple Pay / Google Pay) cannot be fully automated.
- Tap to Pay eligibility, permissions, cancel mid-tap, OS-update banner — mobile checklist in Phase 8.
