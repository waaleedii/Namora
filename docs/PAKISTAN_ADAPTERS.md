# Pakistan adapters (roadmap — do not build live integrations now)

Stripe does not onboard Pakistani businesses for this product path. Whop Tap to Pay excludes Pakistan per research.

## Planned stubs (Phase 9)

Provider ids: `safepay_pk`, `payfast_pk`, `jazzcash_pk`, `raast_pk`. Implementations throw `NotImplementedError` until agreements exist. Disabled unless listed in `ENABLED_PROVIDERS`.

## Research notes (not verified as legal advice)

- Start Android-first with licensed local providers.
- First real use case mentioned in research: **New London Travel (Lahore)** collecting tour/Umrah deposits via a licensed provider payment link and Raast QR into the agency’s own account.
- Hajj/Umrah sales need the agency’s own MoRA and DTS Punjab licences (**not verified here**).
- PKR exchange note from research: SBP weighted average USD 1 = PKR 276.3531 on 4 December 2026 (will move).
- Easypaisa fees: **TODO(UNKNOWN)**. PayFast per-transaction rate: **TODO(UNKNOWN)**. Safepay/PayFast/JazzCash split-payout legality for a software platform: **TODO(UNKNOWN)**.
