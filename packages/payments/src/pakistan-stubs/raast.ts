/**
 * RaastQr (`raast_pk`) — STUB ONLY.
 *
 * Research notes (not an integration):
 * - Account-to-account QR / request-to-pay via a licensed Raast merchant service provider.
 * - Funds credit the merchant's own account (platform never holds funds).
 * - Needs a licensed provider agreement — TODO.
 * - UBL SoftPOS and Easypaisa are noted in docs only (Easypaisa fees TODO(UNKNOWN)).
 *
 * Disabled unless listed in ENABLED_PROVIDERS. See docs/PAKISTAN_ADAPTERS.md.
 */
import { createPakistanStub } from './base.js';

export const RaastQr = createPakistanStub({
  id: 'raast_pk',
  headerNote: 'Raast QR via licensed MSP — agreement required',
  capabilities: {
    hostedOnboarding: false,
    paymentLinks: true,
    hostedCheckout: false,
    cardPresentTapToPay: false,
    wallets: false,
    refunds: false,
    payoutsReadOnly: false,
    applicationFees: false,
  },
});
