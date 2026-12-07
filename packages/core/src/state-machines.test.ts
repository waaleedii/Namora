import { describe, expect, it } from 'vitest';
import { applyPaymentStatus, canTransitionPayment, transitionTap } from './state-machines.js';

describe('payment state machine', () => {
  it('allows happy path', () => {
    expect(canTransitionPayment('requires_payment', 'processing')).toBe(true);
    expect(canTransitionPayment('processing', 'succeeded')).toBe(true);
  });

  it('ignores out-of-order regressive updates', () => {
    expect(applyPaymentStatus('succeeded', 'processing')).toBe('succeeded');
    expect(applyPaymentStatus('succeeded', 'refunded')).toBe('refunded');
  });
});

describe('tap to pay state machine', () => {
  it('moves idle -> checking -> ready -> collecting -> processing -> succeeded', () => {
    let s = transitionTap('idle', 'checking_eligibility');
    s = transitionTap(s, 'ready');
    s = transitionTap(s, 'collecting');
    s = transitionTap(s, 'processing');
    s = transitionTap(s, 'succeeded');
    expect(s).toBe('succeeded');
  });

  it('rejects illegal transitions', () => {
    expect(() => transitionTap('idle', 'succeeded')).toThrow(/Invalid/);
  });
});
