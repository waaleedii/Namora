/**
 * Edge-side provider factory.
 * Full StripeConnectAU lives in packages/payments and is synced via
 * `pnpm run sync:functions` into vendor/. Until the bundle is complete,
 * this module constructs a minimal Stripe-backed client for Edge runtime
 * when STRIPE_SECRET_KEY is present; otherwise callers should use Fake paths.
 */

export type EdgeProviderConfig = {
  chargeModel: 'direct' | 'destination';
  stripeSecretKey: string;
  stripeApiVersion: string;
  webhookSecret: string;
  connectWebhookSecret?: string;
  allowLiveKeys: boolean;
};

export function loadProviderConfig(): EdgeProviderConfig {
  const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY') ?? '';
  if (stripeSecretKey.startsWith('sk_live_') && Deno.env.get('ALLOW_LIVE_KEYS') !== 'true') {
    throw new Error('Live Stripe keys are blocked. Use test mode.');
  }
  return {
    chargeModel: (Deno.env.get('CHARGE_MODEL') as 'direct' | 'destination') || 'direct',
    stripeSecretKey,
    stripeApiVersion: Deno.env.get('STRIPE_API_VERSION') ?? '2026-11-18.endive',
    webhookSecret: Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? '',
    connectWebhookSecret: Deno.env.get('STRIPE_CONNECT_WEBHOOK_SECRET'),
    allowLiveKeys: Deno.env.get('ALLOW_LIVE_KEYS') === 'true',
  };
}

export function assertTestModeOrApproved(secretKey: string): void {
  if (secretKey.startsWith('sk_live_') && Deno.env.get('ALLOW_LIVE_KEYS') !== 'true') {
    throw new Error('Live Stripe keys are blocked');
  }
}
