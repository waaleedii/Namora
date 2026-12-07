import type Stripe from 'stripe';
import { err, ok, type Result } from '@namora/core';
import type {
  AccountStatus,
  NormalizedEvent,
  NormalizedEventType,
  PaymentProvider,
  Payout,
  BalanceSummary,
} from '../types.js';
import type { StripeLike } from './client.js';

export type ChargeModel = 'direct' | 'destination';

export type StripeConnectAUOptions = {
  stripe: StripeLike;
  webhookSecret: string;
  connectWebhookSecret?: string;
  chargeModel?: ChargeModel;
};

function mapAccountStatus(account: Stripe.Account): AccountStatus {
  const due = account.requirements?.currently_due ?? [];
  const disabledReason = account.requirements?.disabled_reason ?? null;
  let status: AccountStatus['status'] = 'in_progress';
  if (account.charges_enabled && account.payouts_enabled) status = 'active';
  else if (disabledReason) status = 'disabled';
  else if (due.length > 0) status = 'restricted';
  else if (!account.details_submitted) status = 'not_started';

  return {
    chargesEnabled: Boolean(account.charges_enabled),
    payoutsEnabled: Boolean(account.payouts_enabled),
    detailsSubmitted: Boolean(account.details_submitted),
    requirementsDue: due,
    disabledReason,
    status,
  };
}

function mapEventType(rawType: string): NormalizedEventType {
  switch (rawType) {
    case 'payment_intent.succeeded':
    case 'checkout.session.completed':
      return 'payment.succeeded';
    case 'payment_intent.payment_failed':
      return 'payment.failed';
    case 'charge.refunded':
    case 'application_fee.refunded':
      return 'payment.refunded';
    case 'charge.dispute.created':
      return 'dispute.opened';
    case 'charge.dispute.closed':
      return 'dispute.closed';
    case 'account.updated':
    case 'account.application.deauthorized':
      return 'account.updated';
    case 'payout.paid':
      return 'payout.paid';
    case 'payout.failed':
      return 'payout.failed';
    default:
      return 'ignored';
  }
}

function toAppError(e: unknown): { code: string; message: string; providerCode?: string } {
  if (e && typeof e === 'object' && 'type' in e) {
    const se = e as Stripe.StripeRawError;
    return {
      code: 'provider_error',
      message: 'Payment partner error. Try again or contact support.',
      providerCode: se.code ?? se.type,
    };
  }
  return {
    code: 'provider_error',
    message: 'Payment partner error. Try again or contact support.',
  };
}

/**
 * Stripe Connect Australia adapter.
 *
 * Charge model default: direct charges on the connected account with application_fee_amount.
 * Destination charges only when CHARGE_MODEL=destination (off by default).
 *
 * Account shape: Accounts v1 with controller properties preferring merchant-of-record /
 * hosted onboarding equivalent to legacy Standard. Documented in docs/DECISIONS.md.
 *
 * Intentionally has NO transfer(), createPayout(), topUp(), holdFunds(), releaseFunds().
 */
export class StripeConnectAU implements PaymentProvider {
  readonly id = 'stripe_connect_au' as const;
  readonly supportedCurrencies = ['AUD'] as const;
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

  private readonly stripe: StripeLike;
  private readonly webhookSecret: string;
  private readonly connectWebhookSecret?: string;
  private readonly chargeModel: ChargeModel;

  constructor(opts: StripeConnectAUOptions) {
    this.stripe = opts.stripe;
    this.webhookSecret = opts.webhookSecret;
    this.connectWebhookSecret = opts.connectWebhookSecret;
    this.chargeModel = opts.chargeModel ?? 'direct';
  }

  async createMerchantAccount(input: {
    merchantId: string;
    email: string;
    country: 'AU' | 'PK';
    businessName?: string;
  }): Promise<Result<{ providerAccountId: string }>> {
    if (input.country !== 'AU') {
      return err({
        code: 'unsupported_country',
        message: 'Stripe Connect AU only supports Australian merchants.',
      });
    }
    try {
      // Prefer controller properties (current Connect guidance) equivalent to Standard:
      // merchant is seller of record; Stripe hosts onboarding; losses/fees on Stripe.
      const account = await this.stripe.accounts.create({
        country: 'AU',
        email: input.email,
        business_type: 'company',
        company: input.businessName ? { name: input.businessName } : undefined,
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        controller: {
          fees: { payer: 'application' },
          losses: { payments: 'application' },
          stripe_dashboard: { type: 'full' },
          requirement_collection: 'stripe',
        },
        metadata: { merchant_id: input.merchantId },
      } as Stripe.AccountCreateParams);
      return ok({ providerAccountId: account.id });
    } catch (e) {
      // Fallback: legacy Standard if controller props unavailable on this account/API.
      try {
        const account = await this.stripe.accounts.create({
          type: 'standard',
          country: 'AU',
          email: input.email,
          business_type: 'company',
          company: input.businessName ? { name: input.businessName } : undefined,
          metadata: { merchant_id: input.merchantId },
        });
        return ok({ providerAccountId: account.id });
      } catch (e2) {
        return err(toAppError(e2 ?? e));
      }
    }
  }

  async createOnboardingLink(input: {
    providerAccountId: string;
    returnUrl: string;
    refreshUrl: string;
  }): Promise<Result<{ url: string; expiresAt: string }>> {
    try {
      const link = await this.stripe.accountLinks.create({
        account: input.providerAccountId,
        refresh_url: input.refreshUrl,
        return_url: input.returnUrl,
        type: 'account_onboarding',
      });
      return ok({
        url: link.url,
        expiresAt: new Date(link.expires_at * 1000).toISOString(),
      });
    } catch (e) {
      return err(toAppError(e));
    }
  }

  async getAccountStatus(input: { providerAccountId: string }): Promise<Result<AccountStatus>> {
    try {
      const account = await this.stripe.accounts.retrieve(input.providerAccountId);
      return ok(mapAccountStatus(account));
    } catch (e) {
      return err(toAppError(e));
    }
  }

  private paymentIntentFeeFields(
    providerAccountId: string,
    applicationFeeMinor: number,
  ): Partial<Stripe.PaymentIntentCreateParams> & { stripeAccount?: string } {
    if (this.chargeModel === 'destination') {
      return {
        application_fee_amount: applicationFeeMinor,
        transfer_data: { destination: providerAccountId },
      };
    }
    return { application_fee_amount: applicationFeeMinor };
  }

  private connectedRequestOptions(providerAccountId: string): { stripeAccount?: string } {
    return this.chargeModel === 'direct' ? { stripeAccount: providerAccountId } : {};
  }

  async createPaymentLink(input: {
    providerAccountId: string;
    amountMinor: number;
    currency: 'AUD' | 'PKR';
    applicationFeeMinor: number;
    publicToken: string;
    returnUrl: string;
    description?: string;
  }): Promise<Result<{ providerRef: string; url: string }>> {
    try {
      const link = await this.stripe.paymentLinks.create(
        {
          line_items: [
            {
              price_data: {
                currency: input.currency.toLowerCase(),
                unit_amount: input.amountMinor,
                product_data: {
                  name: input.description?.trim() || 'Payment',
                },
              },
              quantity: 1,
            },
          ],
          application_fee_amount: input.applicationFeeMinor,
          after_completion: {
            type: 'redirect',
            redirect: { url: `${input.returnUrl}?token=${input.publicToken}` },
          },
          metadata: { public_token: input.publicToken },
        } as Stripe.PaymentLinkCreateParams,
        this.connectedRequestOptions(input.providerAccountId),
      );
      return ok({ providerRef: link.id, url: link.url });
    } catch (e) {
      return err(toAppError(e));
    }
  }

  async createCheckoutSession(input: {
    providerAccountId: string;
    amountMinor: number;
    currency: 'AUD' | 'PKR';
    applicationFeeMinor: number;
    publicToken: string;
    successUrl: string;
    cancelUrl: string;
    description?: string;
  }): Promise<Result<{ providerRef: string; url: string }>> {
    try {
      const session = await this.stripe.checkout.sessions.create(
        {
          mode: 'payment',
          success_url: input.successUrl,
          cancel_url: input.cancelUrl,
          line_items: [
            {
              quantity: 1,
              price_data: {
                currency: input.currency.toLowerCase(),
                unit_amount: input.amountMinor,
                product_data: { name: input.description?.trim() || 'Payment' },
              },
            },
          ],
          payment_intent_data: {
            application_fee_amount: input.applicationFeeMinor,
            metadata: { public_token: input.publicToken },
          },
          metadata: { public_token: input.publicToken },
          expires_at: Math.floor(Date.now() / 1000) + 60 * 60 * 24,
        },
        this.connectedRequestOptions(input.providerAccountId),
      );
      if (!session.url) {
        return err({ code: 'checkout_url_missing', message: 'Checkout session missing URL' });
      }
      return ok({ providerRef: session.id, url: session.url });
    } catch (e) {
      return err(toAppError(e));
    }
  }

  async deactivatePaymentLink(input: {
    providerAccountId: string;
    providerRef: string;
  }): Promise<Result<void>> {
    try {
      await this.stripe.paymentLinks.update(
        input.providerRef,
        { active: false },
        this.connectedRequestOptions(input.providerAccountId),
      );
      return ok(undefined);
    } catch (e) {
      return err(toAppError(e));
    }
  }

  async createPaymentIntent(input: {
    providerAccountId: string;
    amountMinor: number;
    currency: 'AUD' | 'PKR';
    applicationFeeMinor: number;
    description?: string;
    metadata?: Record<string, string>;
  }): Promise<Result<{ providerPaymentId: string; clientSecret: string }>> {
    try {
      const fee = this.paymentIntentFeeFields(input.providerAccountId, input.applicationFeeMinor);
      const { stripeAccount: _sa, ...feeParams } = fee;
      const pi = await this.stripe.paymentIntents.create(
        {
          amount: input.amountMinor,
          currency: input.currency.toLowerCase(),
          automatic_payment_methods: { enabled: true },
          description: input.description,
          metadata: input.metadata,
          ...feeParams,
        },
        this.connectedRequestOptions(input.providerAccountId),
      );
      if (!pi.client_secret) {
        return err({
          code: 'client_secret_missing',
          message: 'Payment intent missing client secret',
        });
      }
      return ok({ providerPaymentId: pi.id, clientSecret: pi.client_secret });
    } catch (e) {
      return err(toAppError(e));
    }
  }

  async createTerminalConnectionToken(input: {
    providerAccountId: string;
  }): Promise<Result<{ secret: string }>> {
    try {
      const token = await this.stripe.terminal.connectionTokens.create(
        {},
        this.connectedRequestOptions(input.providerAccountId),
      );
      return ok({ secret: token.secret });
    } catch (e) {
      return err(toAppError(e));
    }
  }

  async ensureTerminalLocation(input: {
    providerAccountId: string;
    displayName: string;
    address: {
      line1: string;
      line2?: string;
      city: string;
      state?: string;
      postalCode: string;
      country: 'AU' | 'PK';
    };
  }): Promise<Result<{ locationId: string }>> {
    try {
      const location = await this.stripe.terminal.locations.create(
        {
          display_name: input.displayName,
          address: {
            line1: input.address.line1,
            line2: input.address.line2,
            city: input.address.city,
            state: input.address.state,
            postal_code: input.address.postalCode,
            country: input.address.country,
          },
        },
        this.connectedRequestOptions(input.providerAccountId),
      );
      return ok({ locationId: location.id });
    } catch (e) {
      return err(toAppError(e));
    }
  }

  async createTerminalPaymentIntent(input: {
    providerAccountId: string;
    amountMinor: number;
    currency: 'AUD' | 'PKR';
    applicationFeeMinor: number;
    locationId: string;
    description?: string;
  }): Promise<Result<{ providerPaymentId: string; clientSecret: string }>> {
    try {
      const fee = this.paymentIntentFeeFields(input.providerAccountId, input.applicationFeeMinor);
      const { stripeAccount: _sa, ...feeParams } = fee;
      // Stripe API 2026-11-18: prefer allowed_payment_method_types over legacy payment_method_types.
      const pi = await this.stripe.paymentIntents.create(
        {
          amount: input.amountMinor,
          currency: input.currency.toLowerCase(),
          allowed_payment_method_types: ['card_present'],
          capture_method: 'automatic',
          description: input.description,
          metadata: { terminal_location_id: input.locationId },
          ...feeParams,
        } as Stripe.PaymentIntentCreateParams,
        this.connectedRequestOptions(input.providerAccountId),
      );
      if (!pi.client_secret) {
        return err({
          code: 'client_secret_missing',
          message: 'Payment intent missing client secret',
        });
      }
      return ok({ providerPaymentId: pi.id, clientSecret: pi.client_secret });
    } catch (e) {
      return err(toAppError(e));
    }
  }

  async refund(input: {
    providerAccountId: string;
    providerPaymentId: string;
    amountMinor?: number;
    reason?: string;
    idempotencyKey: string;
  }): Promise<Result<{ providerRefundId: string; status: string }>> {
    try {
      const refund = await this.stripe.refunds.create(
        {
          payment_intent: input.providerPaymentId,
          amount: input.amountMinor,
          reason:
            input.reason === 'duplicate' || input.reason === 'fraudulent'
              ? input.reason
              : 'requested_by_customer',
          refund_application_fee: true,
        },
        {
          ...this.connectedRequestOptions(input.providerAccountId),
          idempotencyKey: input.idempotencyKey,
        },
      );
      return ok({ providerRefundId: refund.id, status: refund.status ?? 'pending' });
    } catch (e) {
      return err(toAppError(e));
    }
  }

  async listPayouts(input: {
    providerAccountId: string;
    limit: number;
    startingAfter?: string;
  }): Promise<Result<Payout[]>> {
    try {
      const list = await this.stripe.payouts.list(
        {
          limit: input.limit,
          starting_after: input.startingAfter,
        },
        this.connectedRequestOptions(input.providerAccountId),
      );
      return ok(
        list.data.map((p) => ({
          providerPayoutId: p.id,
          amountMinor: p.amount,
          currency: p.currency.toUpperCase(),
          status: p.status,
          arrivalDate: p.arrival_date
            ? new Date(p.arrival_date * 1000).toISOString().slice(0, 10)
            : null,
          bankLast4: null,
          failureReason: p.failure_message ?? null,
        })),
      );
    } catch (e) {
      return err(toAppError(e));
    }
  }

  async getBalanceSummary(input: { providerAccountId: string }): Promise<Result<BalanceSummary>> {
    try {
      const balance = await this.stripe.balance.retrieve(
        {},
        this.connectedRequestOptions(input.providerAccountId),
      );
      const available = balance.available[0];
      const pending = balance.pending[0];
      return ok({
        availableMinor: available?.amount ?? 0,
        pendingMinor: pending?.amount ?? 0,
        currency: (available?.currency ?? pending?.currency ?? 'aud').toUpperCase(),
      });
    } catch (e) {
      return err(toAppError(e));
    }
  }

  async verifyAndParseWebhook(input: {
    rawBody: string;
    headers: Record<string, string>;
  }): Promise<Result<NormalizedEvent>> {
    const signature = input.headers['stripe-signature'] ?? input.headers['Stripe-Signature'] ?? '';
    try {
      let event: Stripe.Event;
      try {
        event = this.stripe.webhooks.constructEvent(input.rawBody, signature, this.webhookSecret);
      } catch {
        if (!this.connectWebhookSecret) throw new Error('bad_signature');
        event = this.stripe.webhooks.constructEvent(
          input.rawBody,
          signature,
          this.connectWebhookSecret,
        );
      }

      const obj = event.data.object as {
        id?: string;
        amount?: number;
        currency?: string;
        payment_intent?: string | { id: string };
      };

      const providerPaymentId =
        typeof obj.payment_intent === 'string'
          ? obj.payment_intent
          : (obj.payment_intent?.id ??
            (event.type.startsWith('payment_intent') ? obj.id : undefined));

      return ok({
        id: event.id,
        type: mapEventType(event.type),
        providerAccountId: event.account,
        providerPaymentId,
        amountMinor: obj.amount,
        currency: obj.currency?.toUpperCase(),
        rawType: event.type,
        payload: event,
      });
    } catch {
      return err({ code: 'bad_signature', message: 'Invalid webhook signature' });
    }
  }
}
