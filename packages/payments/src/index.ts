/**
 * Payments package — Phase 1 placeholder.
 * PaymentProvider interface, FakeProvider and StripeConnectAU land in Phases 3–4.
 */
export const PAYMENTS_PACKAGE = '@namora/payments' as const;

export type ProviderId =
  'stripe_connect_au' | 'safepay_pk' | 'payfast_pk' | 'jazzcash_pk' | 'raast_pk';
