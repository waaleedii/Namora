import { describe, expect, it } from 'vitest';
import { FakeProvider } from './fake-provider.js';

describe('FakeProvider', () => {
  it('creates accounts and onboarding links', async () => {
    const p = new FakeProvider();
    const acct = await p.createMerchantAccount({
      merchantId: 'm1',
      email: 'a@example.test',
      country: 'AU',
    });
    expect(acct.ok).toBe(true);
    if (!acct.ok) return;
    const link = await p.createOnboardingLink({
      providerAccountId: acct.value.providerAccountId,
      returnUrl: 'https://app.example.com/return',
      refreshUrl: 'https://app.example.com/refresh',
    });
    expect(link.ok).toBe(true);
  });

  it('creates payment intents and refunds', async () => {
    const p = new FakeProvider();
    const pi = await p.createPaymentIntent({
      providerAccountId: 'acct_x',
      amountMinor: 2500,
      currency: 'AUD',
      applicationFeeMinor: 0,
    });
    expect(pi.ok).toBe(true);
    if (!pi.ok) return;
    const refund = await p.refund({
      providerAccountId: 'acct_x',
      providerPaymentId: pi.value.providerPaymentId,
      idempotencyKey: 'idem-1',
    });
    expect(refund.ok).toBe(true);
  });

  it('rejects bad webhook signatures', async () => {
    const p = new FakeProvider();
    const bad = await p.verifyAndParseWebhook({
      rawBody: '{}',
      headers: { 'stripe-signature': 'nope' },
    });
    expect(bad.ok).toBe(false);
  });
});
