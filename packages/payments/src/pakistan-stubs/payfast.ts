/**
 * PayFastPk (`payfast_pk`) — STUB ONLY.
 *
 * Research notes (not an integration):
 * - PayLink (WhatsApp/SMS/email), OneCheckout, PayPOS, RaastPay.
 * - Setup PKR 20,000 non-refundable; no monthly fee; settlement T+2 working days.
 * - Per-transaction rate TODO(UNKNOWN); marketplace/split support TODO(UNKNOWN).
 * - FBR NTN typically required by PayFast (operator to confirm).
 *
 * Disabled unless listed in ENABLED_PROVIDERS. See docs/PAKISTAN_ADAPTERS.md.
 */
import { createPakistanStub } from './base.js';

export const PayFastPk = createPakistanStub({
  id: 'payfast_pk',
  headerNote: 'PayFast PayLink / RaastPay — agreement required',
  capabilities: {
    hostedOnboarding: true,
    paymentLinks: true,
    hostedCheckout: true,
    cardPresentTapToPay: false,
    wallets: true,
    refunds: true,
    payoutsReadOnly: true,
    applicationFees: false,
  },
});
