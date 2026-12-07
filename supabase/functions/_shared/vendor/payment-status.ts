/**
 * Mirrored from packages/core/src/state-machines.ts for Edge runtime.
 * Kept in sync by sync:functions / manual Phase 5 bootstrap.
 */
export type PaymentStatus =
  | 'requires_payment'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'canceled'
  | 'refunded'
  | 'partially_refunded'
  | 'disputed';

const paymentTransitions: Record<PaymentStatus, readonly PaymentStatus[]> = {
  requires_payment: ['processing', 'canceled', 'failed'],
  processing: ['succeeded', 'failed', 'canceled'],
  succeeded: ['partially_refunded', 'refunded', 'disputed'],
  failed: [],
  canceled: [],
  refunded: [],
  partially_refunded: ['refunded', 'disputed'],
  disputed: ['succeeded', 'refunded'],
};

export function canTransitionPayment(from: PaymentStatus, to: PaymentStatus): boolean {
  return paymentTransitions[from].includes(to);
}

export function applyPaymentStatus(
  current: PaymentStatus,
  incoming: PaymentStatus,
): PaymentStatus {
  if (current === incoming) return current;
  if (canTransitionPayment(current, incoming)) return incoming;
  return current;
}
