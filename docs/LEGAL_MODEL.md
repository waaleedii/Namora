# Legal model (software-only platform)

> Not legal advice. A fintech lawyer should confirm before any change to the money flow.

## Summary

- Each merchant is the **seller of record** and a **Stripe Connect connected account** (Australia).
- Identity/KYC and bank details are collected via the provider’s **hosted onboarding**. This platform stores provider account ids and status only — not identity documents or bank numbers.
- Default charge model: **direct charges on the connected account** with an optional `application_fee_amount` to the platform.
- The merchant’s balance and payouts live at the provider. The provider pays the merchant’s **own bank account**.
- **Destination charges** may be enabled later via `CHARGE_MODEL=destination` but are **off by default** (platform would carry refund/dispute/fraud liability).

## What this platform must never do

- No wallet, stored balance, or pooled funds.
- No delayed/manual release of merchant money by the platform.
- No payouts or transfers initiated from a platform-held balance in the default configuration.
- Payouts in the product UI are **read-only**.

## Automated guard

An automated test (Phase 3+) asserts that no code path creates a Transfer or Payout from the platform account when `CHARGE_MODEL=direct`.

## Research background (cite as research, not advice)

- Australia: making non-cash payments can be a financial product needing an AFS licence from ASIC unless an exemption applies; ASIC Instrument 2026/167 extends relief to April 2031; low-value exemption limits noted in research (A$1,000 per client / A$10 million total per ASIC RG 185). Payments licensing reform (Treasury Tranche 1) status newer than late Oct/early Nov 2026: **TODO(UNKNOWN)**.
- Pakistan: State Bank PSO/PSP Rules — a gateway may not act as custodian of consumer money; holding funds needs EMI authorisation. Pakistan adapters are stubs only (Phase 9).
