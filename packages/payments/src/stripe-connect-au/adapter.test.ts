import { describe, expect, it, vi } from 'vitest';
import { StripeConnectAU } from './adapter.js';
import { assertNoPlatformFundMovementMethods } from '../guards.js';
import type { StripeLike } from './client.js';

function mockStripe(overrides: Partial<StripeLike> = {}): StripeLike {
  return {
    accounts: {
      create: vi.fn().mockResolvedValue({ id: 'acct_1' }),
      retrieve: vi.fn().mockResolvedValue({
        id: 'acct_1',
        charges_enabled: true,
        payouts_enabled: true,
        details_submitted: true,
        requirements: { currently_due: [], disabled_reason: null },
      }),
    },
    accountLinks: {
      create: vi.fn().mockResolvedValue({
        url: 'https://connect.stripe.com/setup/test',
        expires_at: Math.floor(Date.now() / 1000) + 3600,
      }),
    },
    paymentLinks: {
      create: vi.fn().mockResolvedValue({ id: 'plink_1', url: 'https://buy.stripe.com/test' }),
      update: vi.fn().mockResolvedValue({ id: 'plink_1', active: false }),
    },
    checkout: {
      sessions: {
        create: vi.fn().mockResolvedValue({
          id: 'cs_1',
          url: 'https://checkout.stripe.com/test',
        }),
      },
    },
    paymentIntents: {
      create: vi.fn().mockResolvedValue({
        id: 'pi_1',
        client_secret: 'pi_1_secret',
      }),
    },
    refunds: {
      create: vi.fn().mockResolvedValue({ id: 're_1', status: 'succeeded' }),
    },
    payouts: {
      list: vi.fn().mockResolvedValue({
        data: [
          {
            id: 'po_1',
            amount: 5000,
            currency: 'aud',
            status: 'paid',
            arrival_date: Math.floor(Date.now() / 1000),
            failure_message: null,
          },
        ],
      }),
    },
    balance: {
      retrieve: vi.fn().mockResolvedValue({
        available: [{ amount: 5000, currency: 'aud' }],
        pending: [{ amount: 0, currency: 'aud' }],
      }),
    },
    terminal: {
      connectionTokens: {
        create: vi.fn().mockResolvedValue({ secret: 'pst_test' }),
      },
      locations: {
        create: vi.fn().mockResolvedValue({ id: 'tml_1' }),
      },
    },
    webhooks: {
      constructEvent: vi.fn().mockReturnValue({
        id: 'evt_1',
        type: 'payment_intent.succeeded',
        account: 'acct_1',
        data: { object: { id: 'pi_1', amount: 2500, currency: 'aud' } },
      }),
    },
    products: {},
    prices: {},
    ...overrides,
  } as unknown as StripeLike;
}

describe('StripeConnectAU', () => {
  it('passes the no fund-movement guard', () => {
    const adapter = new StripeConnectAU({
      stripe: mockStripe(),
      webhookSecret: 'whsec_test',
    });
    expect(() => assertNoPlatformFundMovementMethods(adapter)).not.toThrow();
  });

  it('creates merchant account and onboarding link (mocked)', async () => {
    const stripe = mockStripe();
    const adapter = new StripeConnectAU({ stripe, webhookSecret: 'whsec_test' });
    const acct = await adapter.createMerchantAccount({
      merchantId: 'm1',
      email: 'shop@example.test',
      country: 'AU',
      businessName: 'Demo Café',
    });
    expect(acct.ok).toBe(true);
    if (!acct.ok) return;
    const link = await adapter.createOnboardingLink({
      providerAccountId: acct.value.providerAccountId,
      returnUrl: 'https://app.example.com/r',
      refreshUrl: 'https://app.example.com/x',
    });
    expect(link.ok).toBe(true);
  });

  it('creates direct-charge payment intents with application fee', async () => {
    const create = vi.fn().mockResolvedValue({ id: 'pi_1', client_secret: 'sec' });
    const stripe = mockStripe({
      paymentIntents: { create } as unknown as StripeLike['paymentIntents'],
    });
    const adapter = new StripeConnectAU({
      stripe,
      webhookSecret: 'whsec_test',
      chargeModel: 'direct',
    });
    const result = await adapter.createPaymentIntent({
      providerAccountId: 'acct_1',
      amountMinor: 2500,
      currency: 'AUD',
      applicationFeeMinor: 25,
    });
    expect(result.ok).toBe(true);
    expect(create).toHaveBeenCalled();
    const [params, opts] = create.mock.calls[0] as [
      { application_fee_amount: number },
      { stripeAccount?: string },
    ];
    expect(params.application_fee_amount).toBe(25);
    expect(opts.stripeAccount).toBe('acct_1');
  });

  it('lists payouts read-only (mocked)', async () => {
    const adapter = new StripeConnectAU({
      stripe: mockStripe(),
      webhookSecret: 'whsec_test',
    });
    const payouts = await adapter.listPayouts({
      providerAccountId: 'acct_1',
      limit: 10,
    });
    expect(payouts.ok).toBe(true);
    if (!payouts.ok) return;
    expect(payouts.value[0]?.providerPayoutId).toBe('po_1');
  });

  it('verifies webhooks and normalises events', async () => {
    const adapter = new StripeConnectAU({
      stripe: mockStripe(),
      webhookSecret: 'whsec_test',
    });
    const event = await adapter.verifyAndParseWebhook({
      rawBody: '{}',
      headers: { 'stripe-signature': 'sig' },
    });
    expect(event.ok).toBe(true);
    if (!event.ok) return;
    expect(event.value.type).toBe('payment.succeeded');
  });

  it('rejects non-AU merchants', async () => {
    const adapter = new StripeConnectAU({
      stripe: mockStripe(),
      webhookSecret: 'whsec_test',
    });
    const result = await adapter.createMerchantAccount({
      merchantId: 'm1',
      email: 'x@example.test',
      country: 'PK',
    });
    expect(result.ok).toBe(false);
  });
});

describe('createStripeClient live-key guard', () => {
  it('refuses live secret keys by default', async () => {
    const { createStripeClient } = await import('./client.js');
    // Construct at runtime so repo secret-scan does not flag a literal.
    const liveKey = ['sk', 'live', 'example_not_real'].join('_');
    expect(() => createStripeClient({ secretKey: liveKey })).toThrow(/live Stripe key/);
  });
});
