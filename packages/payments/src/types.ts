import type { Result } from '@namora/core';
import type {
  Address,
  CreateCheckoutInput,
  CreatePaymentIntentInput,
  CreatePaymentLinkInput,
  CreateTerminalIntentInput,
} from '@namora/core';

export type ProviderId =
  'stripe_connect_au' | 'safepay_pk' | 'payfast_pk' | 'jazzcash_pk' | 'raast_pk';

export type Currency = 'AUD' | 'PKR';

export type AccountStatus = {
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  detailsSubmitted: boolean;
  requirementsDue: string[];
  disabledReason: string | null;
  status: 'not_started' | 'in_progress' | 'restricted' | 'active' | 'disabled';
};

export type Payout = {
  providerPayoutId: string;
  amountMinor: number;
  currency: Currency | string;
  status: string;
  arrivalDate: string | null;
  bankLast4: string | null;
  failureReason: string | null;
};

export type BalanceSummary = {
  availableMinor: number;
  pendingMinor: number;
  currency: Currency | string;
};

export type NormalizedEventType =
  | 'payment.succeeded'
  | 'payment.failed'
  | 'payment.refunded'
  | 'dispute.opened'
  | 'dispute.closed'
  | 'account.updated'
  | 'payout.paid'
  | 'payout.failed'
  | 'ignored';

export type NormalizedEvent = {
  id: string;
  type: NormalizedEventType;
  providerAccountId?: string;
  providerPaymentId?: string;
  providerRefundId?: string;
  providerPayoutId?: string;
  providerDisputeId?: string;
  amountMinor?: number;
  currency?: string;
  rawType: string;
  payload: unknown;
};

export type PaymentProvider = {
  id: ProviderId;
  supportedCurrencies: readonly Currency[];
  capabilities: {
    hostedOnboarding: boolean;
    paymentLinks: boolean;
    hostedCheckout: boolean;
    cardPresentTapToPay: boolean;
    wallets: boolean;
    refunds: boolean;
    payoutsReadOnly: boolean;
    applicationFees: boolean;
  };

  createMerchantAccount(input: {
    merchantId: string;
    email: string;
    country: 'AU' | 'PK';
    businessName?: string;
  }): Promise<Result<{ providerAccountId: string }>>;

  createOnboardingLink(input: {
    providerAccountId: string;
    returnUrl: string;
    refreshUrl: string;
  }): Promise<Result<{ url: string; expiresAt: string }>>;

  getAccountStatus(input: { providerAccountId: string }): Promise<Result<AccountStatus>>;

  createPaymentLink(
    input: CreatePaymentLinkInput & {
      providerAccountId: string;
      applicationFeeMinor: number;
      publicToken: string;
      returnUrl: string;
    },
  ): Promise<Result<{ providerRef: string; url: string }>>;

  createCheckoutSession(
    input: CreateCheckoutInput & {
      providerAccountId: string;
      applicationFeeMinor: number;
      publicToken: string;
      successUrl: string;
      cancelUrl: string;
    },
  ): Promise<Result<{ providerRef: string; url: string }>>;

  deactivatePaymentLink(input: {
    providerAccountId: string;
    providerRef: string;
  }): Promise<Result<void>>;

  createPaymentIntent(
    input: CreatePaymentIntentInput & {
      providerAccountId: string;
      applicationFeeMinor: number;
    },
  ): Promise<Result<{ providerPaymentId: string; clientSecret: string }>>;

  createTerminalConnectionToken(input: {
    providerAccountId: string;
  }): Promise<Result<{ secret: string }>>;

  ensureTerminalLocation(input: {
    providerAccountId: string;
    displayName: string;
    address: Address;
  }): Promise<Result<{ locationId: string }>>;

  createTerminalPaymentIntent(
    input: CreateTerminalIntentInput & {
      providerAccountId: string;
      applicationFeeMinor: number;
    },
  ): Promise<Result<{ providerPaymentId: string; clientSecret: string }>>;

  refund(input: {
    providerAccountId: string;
    providerPaymentId: string;
    amountMinor?: number;
    reason?: string;
    idempotencyKey: string;
  }): Promise<Result<{ providerRefundId: string; status: string }>>;

  listPayouts(input: {
    providerAccountId: string;
    limit: number;
    startingAfter?: string;
  }): Promise<Result<Payout[]>>;

  getBalanceSummary?(input: { providerAccountId: string }): Promise<Result<BalanceSummary>>;

  verifyAndParseWebhook(input: {
    rawBody: string;
    headers: Record<string, string>;
  }): Promise<Result<NormalizedEvent>>;
};

/** Intentionally absent from PaymentProvider (compile-time documentation). */
export type ForbiddenProviderMethods =
  'transfer' | 'createPayout' | 'topUp' | 'holdFunds' | 'releaseFunds';
