import { describe, expect, it } from 'vitest';
import { createPaymentProvider } from '../factory.js';
import {
  JazzCashPk,
  NotImplementedError,
  PayFastPk,
  RaastQr,
  SafepaySubMerchant,
} from './index.js';

describe('Pakistan stubs', () => {
  it('throw NotImplementedError on every operation', async () => {
    const stubs = [SafepaySubMerchant, PayFastPk, JazzCashPk, RaastQr];
    for (const stub of stubs) {
      await expect(
        stub.createMerchantAccount({
          merchantId: 'm',
          email: 'a@b.c',
          country: 'PK',
        }),
      ).rejects.toBeInstanceOf(NotImplementedError);
      await expect(
        stub.createPaymentLink({
          providerAccountId: 'x',
          amountMinor: 100,
          currency: 'PKR',
          singleUse: true,
          expiresInMinutes: 60,
          applicationFeeMinor: 0,
          publicToken: 'tok',
          returnUrl: 'https://example.com',
        }),
      ).rejects.toBeInstanceOf(NotImplementedError);
      await expect(stub.listPayouts({ providerAccountId: 'x', limit: 10 })).rejects.toMatchObject({
        message: /needs merchant agreement/,
      });
    }
  });

  it('advertise PKR and research capabilities', () => {
    expect(SafepaySubMerchant.supportedCurrencies).toEqual(['PKR']);
    expect(SafepaySubMerchant.capabilities.paymentLinks).toBe(true);
    expect(JazzCashPk.capabilities.cardPresentTapToPay).toBe(true);
    expect(RaastQr.capabilities.cardPresentTapToPay).toBe(false);
  });

  it('remain disabled by ENABLED_PROVIDERS default', () => {
    expect(() => createPaymentProvider('safepay_pk')).toThrow(/disabled by ENABLED_PROVIDERS/);
    expect(() =>
      createPaymentProvider('jazzcash_pk', { enabledProviders: ['stripe_connect_au'] }),
    ).toThrow(/disabled/);
  });

  it('can be constructed when explicitly enabled (still throws on use)', async () => {
    const provider = createPaymentProvider('safepay_pk', {
      enabledProviders: ['safepay_pk'],
    });
    expect(provider.id).toBe('safepay_pk');
    await expect(
      provider.createPaymentIntent({
        providerAccountId: 'x',
        amountMinor: 100,
        currency: 'PKR',
        applicationFeeMinor: 0,
      }),
    ).rejects.toBeInstanceOf(NotImplementedError);
  });
});
