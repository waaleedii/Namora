import type { PaymentProvider, ProviderId } from './types.js';
import { FakeProvider } from './fake-provider.js';
import { createStripeClient } from './stripe-connect-au/client.js';
import { StripeConnectAU, type ChargeModel } from './stripe-connect-au/adapter.js';

export type ProviderFactoryOptions = {
  /** When true, always return FakeProvider (tests / Storybook). */
  useFake?: boolean;
  enabledProviders?: ProviderId[];
  stripeSecretKey?: string;
  stripeWebhookSecret?: string;
  stripeConnectWebhookSecret?: string;
  stripeApiVersion?: string;
  chargeModel?: ChargeModel;
  allowLiveKeys?: boolean;
};

const registry = new Map<ProviderId, () => PaymentProvider>();

export function registerProvider(id: ProviderId, factory: () => PaymentProvider): void {
  registry.set(id, factory);
}

export function createPaymentProvider(
  id: ProviderId,
  opts: ProviderFactoryOptions = {},
): PaymentProvider {
  const enabled = opts.enabledProviders ?? ['stripe_connect_au'];
  if (!enabled.includes(id)) {
    throw new Error(`Provider ${id} is disabled by ENABLED_PROVIDERS`);
  }
  if (opts.useFake) return new FakeProvider();

  const registered = registry.get(id);
  if (registered) return registered();

  if (id === 'stripe_connect_au') {
    const secretKey = opts.stripeSecretKey ?? process.env.STRIPE_SECRET_KEY;
    const webhookSecret = opts.stripeWebhookSecret ?? process.env.STRIPE_WEBHOOK_SECRET;
    if (!secretKey || !webhookSecret || secretKey.includes('replace-me')) {
      return new FakeProvider();
    }
    const stripe = createStripeClient({
      secretKey,
      apiVersion: opts.stripeApiVersion ?? process.env.STRIPE_API_VERSION,
      allowLiveKeys: opts.allowLiveKeys ?? process.env.ALLOW_LIVE_KEYS === 'true',
    });
    return new StripeConnectAU({
      stripe,
      webhookSecret,
      connectWebhookSecret:
        opts.stripeConnectWebhookSecret ?? process.env.STRIPE_CONNECT_WEBHOOK_SECRET,
      chargeModel:
        opts.chargeModel ?? ((process.env.CHARGE_MODEL as ChargeModel | undefined) || 'direct'),
    });
  }

  throw new Error(`Provider ${id} is not implemented`);
}
