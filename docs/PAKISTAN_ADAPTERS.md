# Pakistan adapters (roadmap — stubs only)

Stripe does not onboard Pakistani businesses for this product path. Whop Tap to Pay excludes Pakistan per research. Live Pakistan integrations are **not** built in this repo; only `PaymentProvider` stubs that throw `NotImplementedError("needs merchant agreement")`.

Default `ENABLED_PROVIDERS=stripe_connect_au`. Pakistan ids stay disabled until a human adds them after agreements + legal review.

## Stub providers (`packages/payments/src/pakistan-stubs/`)

| Id            | Class                | Capabilities (declared)                              | Notes                                                      |
| ------------- | -------------------- | ---------------------------------------------------- | ---------------------------------------------------------- |
| `safepay_pk`  | `SafepaySubMerchant` | links, checkout, wallets, refunds, payouts read-only | Aggregator-merchants API; **do not call payout endpoints** |
| `payfast_pk`  | `PayFastPk`          | links, checkout, wallets, refunds                    | PayLink / RaastPay; MDR TODO(UNKNOWN)                      |
| `jazzcash_pk` | `JazzCashPk`         | links + Android Tap on Phone capability flag         | Marketplace/split TODO(UNKNOWN)                            |
| `raast_pk`    | `RaastQr`            | payment links / QR only                              | Needs licensed Raast MSP                                   |

UBL SoftPOS and Easypaisa are documented here only (not stubbed as providers). Easypaisa fees: **TODO(UNKNOWN)**.

## Safepay (`safepay_pk`)

Most promising path from research: Safepay documents an **aggregator-merchants API** (`POST /v1/aggregators/{aggregator_id}/merchants` with `merchant_external_id`, settlement `iban`, `name`, `enabled`, `raast_merchant_id`, `rate_card`; header `X-SFPY-AGGREGATOR-SECRET-KEY`). Safepay runs KYC/KYB and blocks payments until the merchant is `ENABLED`.

A payout endpoint is documented as `POST /v1/aggregators/{aggregator_id}/payout` with `request_id` (UUID v4), `amount` (PKR string), `creditor_iban`. **Becoming a Safepay aggregator needs its own agreement. Whether the platform may use the payout endpoint without becoming a regulated fund-holder is TODO(UNKNOWN)** — confirm with Safepay and a Pakistani lawyer. **Do not call payout endpoints from Namora code.**

Published Safepay fees at research time: cards 2.9% + Rs 30 (+0.3% international), wallets 1.5%, Raast up to 1.5%, instant payouts 1.5%, disputes Rs 3,000; no setup or monthly fee. Verify before quoting.

## PayFast (`payfast_pk`)

PayLink (WhatsApp/SMS/email), OneCheckout, PayPOS, RaastPay. Setup PKR 20,000 non-refundable; no monthly fee; settlement T+2 working days. Per-transaction rate **TODO(UNKNOWN)**; marketplace/split **TODO(UNKNOWN)**. FBR NTN typically required (operator to confirm).

## JazzCash (`jazzcash_pk`)

Raast QR, pay-via-link, Tap on Phone (NFC Android POS). Q4 2026 schedule per research Page: Raast QR 0.25%, pay-via-link 3%, Tap on Phone 2% with Rs 0 monthly fee — **verify**. Marketplace/split **TODO(UNKNOWN)**. Website gateway MDR **TODO(UNKNOWN)**.

## Raast QR (`raast_pk`)

Account-to-account QR / request-to-pay via a licensed Raast merchant service provider; funds credit the merchant’s own account. Needs a provider agreement — TODO.

## Regulatory research summary (not legal advice)

Source caveat: a Lahore law firm summary dated **3 November 2026** was used because the SBP site blocked automated fetches. **Read the SBP circulars before acting.**

- **SBP PSO/PSP rules:** a gateway may not act as custodian of consumer money; settlement happens at an SBP-licensed bank; capital note PKR 200 million (confirm current circular).
- **EMI regulations:** PKR 200 million capital, trust account (confirm current circular).
- **FBR NTN** needed by PayFast and Safepay (operator to confirm).
- **SECP** company if selling the software on; **PSEB** for IT exports (operator to confirm).
- Platform must **never hold customer funds**; Pakistan identity data (CNIC) is out of scope for the AU product and must not be collected by the platform.

## Product roadmap note

- Start **Android-first** with licensed local providers; no Pakistani Tap to Pay on iPhone was found in research.
- First real use case mentioned: **New London Travel (Lahore)** collecting tour/Umrah deposits via a licensed provider’s payment link and Raast QR into the agency’s own account.
- Hajj/Umrah sales need the agency’s own MoRA and DTS Punjab licences (**not verified here**).
- PKR exchange note from research: SBP weighted average USD 1 = PKR 276.3531 on **4 December 2026** (will move).
- Safepay/PayFast/JazzCash split-payout legality for a software platform: **TODO(UNKNOWN)**.
