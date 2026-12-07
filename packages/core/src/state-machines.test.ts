import { describe, expect, it } from 'vitest';
import {
  applyPaymentStatus,
  canTransitionPayment,
  canTransitionTap,
  transitionTap,
  tryTransitionTap,
} from './state-machines.js';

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
  it('moves idle through reader connect and successful tap', () => {
    let s = transitionTap('idle', 'initializing_sdk');
    s = transitionTap(s, 'discovering_reader');
    s = transitionTap(s, 'connecting_reader');
    s = transitionTap(s, 'reader_ready');
    s = transitionTap(s, 'awaiting_amount');
    s = transitionTap(s, 'creating_payment_intent');
    s = transitionTap(s, 'awaiting_tap');
    s = transitionTap(s, 'reading_card');
    s = transitionTap(s, 'processing');
    s = transitionTap(s, 'succeeded');
    expect(s).toBe('succeeded');
  });

  it('supports decline then retry path', () => {
    let s = transitionTap('awaiting_tap', 'declined');
    s = transitionTap(s, 'retry_other_method');
    expect(s).toBe('retry_other_method');
    expect(canTransitionTap(s, 'awaiting_amount')).toBe(true);
  });

  it('rejects illegal transitions', () => {
    expect(() => transitionTap('idle', 'succeeded')).toThrow(/Invalid/);
  });

  it('tryTransitionTap keeps state on illegal edges', () => {
    expect(tryTransitionTap('idle', 'succeeded')).toBe('idle');
  });
});
