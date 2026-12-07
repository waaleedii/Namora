import { err, ok, type Result } from '@namora/core';
import type { AccountStatus, NormalizedEvent, PaymentProvider, Payout } from './types.js';

/**
 * In-memory PaymentProvider for unit tests and Playwright/Storybook.
 * Never talks to a network. Never creates transfers or platform payouts.
 */
export class FakeProvider implements PaymentProvider {
  readonly id = 'stripe_connect_au' as const;
  readonly supportedCurrencies = ['AUD', 'PKR'] as const;
  readonly capabilities = {
    hostedOnboarding: true,
    paymentLinks: true,
    hostedCheckout: true,
    cardPresentTapToPay: true,
    wallets: true,
    refunds: true,
    payoutsReadOnly: true,
    applicationFees: true,
  };

  private accounts = new Map<string, AccountStatus>();
  private payments = new Map<string, { amount: number; refunded: number }>();
  private events = new Map<string, NormalizedEvent>();
  private seq = 0;

  private nextId(prefix: string): string {
    this.seq += 1;
    return `${prefix}_fake_${this.seq}`;
  }

  async createMerchantAccount(input: {
    merchantId: string;
    email: string;
    country: 'AU' | 'PK';
    businessName?: string;
  }): Promise<Result<{ providerAccountId: string }>> {
    const providerAccountId = this.nextId('acct');
    this.accounts.set(providerAccountId, {
      chargesEnabled: false,
      payoutsEnabled: false,
      detailsSubmitted: false,
      requirementsDue: ['individual.verification.document'],
      disabledReason: null,
      status: 'in_progress',
    });
    void input;
    return ok({ providerAccountId });
  }

  async createOnboardingLink(input: {
    providerAccountId: string;
    returnUrl: string;
    refreshUrl: string;
  }): Promise<Result<{ url: string; expiresAt: string }>> {
    if (!this.accounts.has(input.providerAccountId)) {
      return err({ code: 'account_not_found', message: 'Account not found' });
    }
    return ok({
      url: `https://example.test/onboard/${input.providerAccountId}?return=${encodeURIComponent(input.returnUrl)}`,
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
    });
  }

  async getAccountStatus(input: { providerAccountId: string }): Promise<Result<AccountStatus>> {
    const status = this.accounts.get(input.providerAccountId);
    if (!status) return err({ code: 'account_not_found', message: 'Account not found' });
    return ok(status);
  }

  /** Test helper: mark account active. */
  activateAccount(providerAccountId: string): void {
    this.accounts.set(providerAccountId, {
      chargesEnabled: true,
      payoutsEnabled: true,
      detailsSubmitted: true,
      requirementsDue: [],
      disabledReason: null,
      status: 'active',
    });
  }

  async createPaymentLink(input: {
    providerAccountId: string;
    amountMinor: number;
    currency: 'AUD' | 'PKR';
    applicationFeeMinor: number;
    publicToken: string;
    returnUrl: string;
  }): Promise<Result<{ providerRef: string; url: string }>> {
    const providerRef = this.nextId('plink');
    return ok({
      providerRef,
      url: `${input.returnUrl.replace(/\/$/, '')}/pay/${input.publicToken}`,
    });
  }

  async createCheckoutSession(input: {
    providerAccountId: string;
    amountMinor: number;
    currency: 'AUD' | 'PKR';
    applicationFeeMinor: number;
    publicToken: string;
    successUrl: string;
    cancelUrl: string;
  }): Promise<Result<{ providerRef: string; url: string }>> {
    const providerRef = this.nextId('cs');
    void input.cancelUrl;
    return ok({ providerRef, url: input.successUrl });
  }

  async deactivatePaymentLink(): Promise<Result<void>> {
    return ok(undefined);
  }

  async createPaymentIntent(input: {
    providerAccountId: string;
    amountMinor: number;
    currency: 'AUD' | 'PKR';
    applicationFeeMinor: number;
  }): Promise<Result<{ providerPaymentId: string; clientSecret: string }>> {
    const providerPaymentId = this.nextId('pi');
    this.payments.set(providerPaymentId, { amount: input.amountMinor, refunded: 0 });
    return ok({
      providerPaymentId,
      clientSecret: `${providerPaymentId}_secret_fake`,
    });
  }

  async createTerminalConnectionToken(): Promise<Result<{ secret: string }>> {
    return ok({ secret: this.nextId('tok') });
  }

  async ensureTerminalLocation(): Promise<Result<{ locationId: string }>> {
    return ok({ locationId: this.nextId('tml') });
  }

  async createTerminalPaymentIntent(input: {
    providerAccountId: string;
    amountMinor: number;
    currency: 'AUD' | 'PKR';
    applicationFeeMinor: number;
    locationId: string;
  }): Promise<Result<{ providerPaymentId: string; clientSecret: string }>> {
    return this.createPaymentIntent(input);
  }

  async refund(input: {
    providerAccountId: string;
    providerPaymentId: string;
    amountMinor?: number;
    reason?: string;
    idempotencyKey: string;
  }): Promise<Result<{ providerRefundId: string; status: string }>> {
    const payment = this.payments.get(input.providerPaymentId);
    if (!payment) {
      return err({ code: 'payment_not_found', message: 'Payment not found' });
    }
    const amount = input.amountMinor ?? payment.amount - payment.refunded;
    payment.refunded += amount;
    void input.idempotencyKey;
    return ok({ providerRefundId: this.nextId('re'), status: 'succeeded' });
  }

  async listPayouts(): Promise<Result<Payout[]>> {
    return ok([
      {
        providerPayoutId: this.nextId('po'),
        amountMinor: 50_000,
        currency: 'AUD',
        status: 'paid',
        arrivalDate: new Date().toISOString().slice(0, 10),
        bankLast4: '1234',
        failureReason: null,
      },
    ]);
  }

  async getBalanceSummary(): Promise<
    Result<{ availableMinor: number; pendingMinor: number; currency: string }>
  > {
    return ok({ availableMinor: 50_000, pendingMinor: 0, currency: 'AUD' });
  }

  async verifyAndParseWebhook(input: {
    rawBody: string;
    headers: Record<string, string>;
  }): Promise<Result<NormalizedEvent>> {
    if (input.headers['stripe-signature'] !== 'fake') {
      return err({ code: 'bad_signature', message: 'Invalid signature' });
    }
    const body = JSON.parse(input.rawBody) as {
      id: string;
      type: string;
      data?: { object?: { id?: string } };
    };
    if (this.events.has(body.id)) {
      return ok(this.events.get(body.id)!);
    }
    const event: NormalizedEvent = {
      id: body.id,
      type: body.type.includes('succeeded')
        ? 'payment.succeeded'
        : body.type.includes('failed')
          ? 'payment.failed'
          : 'ignored',
      providerPaymentId: body.data?.object?.id,
      rawType: body.type,
      payload: body,
    };
    this.events.set(body.id, event);
    return ok(event);
  }
}
