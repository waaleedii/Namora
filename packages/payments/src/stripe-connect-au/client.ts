import Stripe from 'stripe';

export type StripeClientOptions = {
  secretKey: string;
  apiVersion?: string;
  allowLiveKeys?: boolean;
};

/**
 * Creates a Stripe SDK client. Refuses live keys unless allowLiveKeys is true.
 */
export function createStripeClient(opts: StripeClientOptions): Stripe {
  if (opts.secretKey.startsWith('sk_live_') && opts.allowLiveKeys !== true) {
    throw new Error(
      'Refusing live Stripe key. Use sk_test_… or set ALLOW_LIVE_KEYS=true after human approval.',
    );
  }
  if (!opts.secretKey.startsWith('sk_test_') && !opts.secretKey.startsWith('sk_live_')) {
    // Placeholder / fake keys for construction in unit tests that inject a mock.
    // Real calls require a valid key.
  }

  const apiVersion = (opts.apiVersion ??
    process.env.STRIPE_API_VERSION ??
    '2026-11-18.endive') as Stripe.LatestApiVersion;

  return new Stripe(opts.secretKey, {
    apiVersion,
    typescript: true,
    appInfo: {
      name: 'Namora',
      version: '0.1.0',
      url: 'https://app.example.com',
    },
  });
}

export type StripeLike = Pick<
  Stripe,
  | 'accounts'
  | 'accountLinks'
  | 'paymentLinks'
  | 'checkout'
  | 'paymentIntents'
  | 'refunds'
  | 'payouts'
  | 'balance'
  | 'terminal'
  | 'webhooks'
  | 'products'
  | 'prices'
>;
