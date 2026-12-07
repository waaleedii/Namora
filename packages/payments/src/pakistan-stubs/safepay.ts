/**
 * SafepaySubMerchant (`safepay_pk`) — STUB ONLY.
 *
 * Research notes (not an integration):
 * - Aggregator-merchants API: POST /v1/aggregators/{aggregator_id}/merchants
 *   with merchant_external_id, settlement iban, name, enabled, raast_merchant_id, rate_card;
 *   header X-SFPY-AGGREGATOR-SECRET-KEY.
 * - Safepay runs KYC/KYB; payments blocked until merchant ENABLED.
 * - Documented payout endpoint POST /v1/aggregators/{id}/payout — **do not call**;
 *   whether a software platform may use it without becoming a regulated fund-holder
 *   is TODO(UNKNOWN) and needs Safepay + Pakistani counsel.
 * - Published fees (research time): cards 2.9% + Rs 30 (+0.3% intl), wallets 1.5%,
 *   Raast up to 1.5%, instant payouts 1.5%, disputes Rs 3,000; no setup/monthly fee.
 *
 * Disabled unless listed in ENABLED_PROVIDERS. See docs/PAKISTAN_ADAPTERS.md.
 */
import { createPakistanStub } from './base.js';

export const SafepaySubMerchant = createPakistanStub({
  id: 'safepay_pk',
  headerNote: 'Safepay aggregator-merchant API — agreement required',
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
