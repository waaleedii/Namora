/**
 * JazzCashPk (`jazzcash_pk`) — STUB ONLY.
 *
 * Research notes (not an integration):
 * - Raast QR, pay-via-link, Tap on Phone (NFC Android POS).
 * - Q4 2026 schedule per research Page: Raast QR 0.25%, pay-via-link 3%,
 *   Tap on Phone 2% with Rs 0 monthly fee (verify before quoting to merchants).
 * - Marketplace/split TODO(UNKNOWN). Website gateway MDR TODO(UNKNOWN).
 * - Android-first for any Pakistan tap-to-pay; no Pakistani Tap to Pay on iPhone found.
 *
 * Disabled unless listed in ENABLED_PROVIDERS. See docs/PAKISTAN_ADAPTERS.md.
 */
import { createPakistanStub } from './base.js';

export const JazzCashPk = createPakistanStub({
  id: 'jazzcash_pk',
  headerNote: 'JazzCash Raast QR / Tap on Phone — agreement required',
  capabilities: {
    hostedOnboarding: true,
    paymentLinks: true,
    hostedCheckout: true,
    cardPresentTapToPay: true,
    wallets: true,
    refunds: true,
    payoutsReadOnly: true,
    applicationFees: false,
  },
});
