import type { PaymentProvider, ProviderId } from './types.js';
import { FakeProvider } from './fake-provider.js';

export type ProviderFactoryOptions = {
  /** When true, always return FakeProvider (tests / Storybook). */
  useFake?: boolean;
  enabledProviders?: ProviderId[];
};

/**
 * Selects a PaymentProvider by id. StripeConnectAU lands in Phase 4;
 * Pakistan stubs in Phase 9. Until then, only FakeProvider is constructed here
 * unless Stripe adapter is registered.
 */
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
  const factory = registry.get(id);
  if (!factory) {
    if (id === 'stripe_connect_au') {
      // Phase 4 registers StripeConnectAU; Fake fallback for Phase 3 scaffolding.
      return new FakeProvider();
    }
    throw new Error(`Provider ${id} is not implemented`);
  }
  return factory();
}
