import type { PaymentProvider, ProviderId } from '../types.js';
import { NotImplementedError } from './errors.js';

type Capabilities = PaymentProvider['capabilities'];

/**
 * Shared stub: every PaymentProvider method throws {@link NotImplementedError}.
 * Never call provider payout/transfer endpoints from these stubs.
 */
export function createPakistanStub(opts: {
  id: Exclude<ProviderId, 'stripe_connect_au'>;
  capabilities: Capabilities;
  headerNote: string;
}): PaymentProvider {
  const fail = (): never => {
    throw new NotImplementedError('needs merchant agreement');
  };

  return {
    id: opts.id,
    supportedCurrencies: ['PKR'],
    capabilities: opts.capabilities,
    createMerchantAccount: async () => fail(),
    createOnboardingLink: async () => fail(),
    getAccountStatus: async () => fail(),
    createPaymentLink: async () => fail(),
    createCheckoutSession: async () => fail(),
    deactivatePaymentLink: async () => fail(),
    createPaymentIntent: async () => fail(),
    createTerminalConnectionToken: async () => fail(),
    ensureTerminalLocation: async () => fail(),
    createTerminalPaymentIntent: async () => fail(),
    refund: async () => fail(),
    listPayouts: async () => fail(),
    getBalanceSummary: async () => fail(),
    verifyAndParseWebhook: async () => fail(),
  };
}
