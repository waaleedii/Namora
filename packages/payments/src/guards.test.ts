import { describe, expect, it } from 'vitest';
import { FakeProvider } from './fake-provider.js';
import { assertNoPlatformFundMovementMethods, listForbiddenMethods } from './guards.js';
import { createPaymentProvider } from './factory.js';

describe('no platform fund movement', () => {
  it('documents forbidden methods', () => {
    expect(listForbiddenMethods()).toEqual([
      'transfer',
      'createPayout',
      'topUp',
      'holdFunds',
      'releaseFunds',
    ]);
  });

  it('FakeProvider does not implement transfer/payout creation', () => {
    const provider = new FakeProvider();
    expect(() => assertNoPlatformFundMovementMethods(provider)).not.toThrow();
  });

  it('factory default provider also passes the guard', () => {
    const provider = createPaymentProvider('stripe_connect_au', { useFake: true });
    expect(() => assertNoPlatformFundMovementMethods(provider)).not.toThrow();
  });
});
