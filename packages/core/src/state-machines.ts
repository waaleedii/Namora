export type PaymentStatus =
  | 'requires_payment'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'canceled'
  | 'refunded'
  | 'partially_refunded'
  | 'disputed';

export type TapToPayState =
  | 'idle'
  | 'checking_eligibility'
  | 'ineligible'
  | 'connecting'
  | 'ready'
  | 'collecting'
  | 'processing'
  | 'succeeded'
  | 'declined'
  | 'canceled'
  | 'offline'
  | 'error';

const paymentTransitions: Record<PaymentStatus, readonly PaymentStatus[]> = {
  requires_payment: ['processing', 'canceled', 'failed'],
  processing: ['succeeded', 'failed', 'canceled'],
  succeeded: ['partially_refunded', 'refunded', 'disputed'],
  failed: [],
  canceled: [],
  refunded: [],
  partially_refunded: ['refunded', 'disputed'],
  disputed: ['succeeded', 'refunded'], // dispute closed outcomes
};

const tapTransitions: Record<TapToPayState, readonly TapToPayState[]> = {
  idle: ['checking_eligibility', 'offline'],
  checking_eligibility: ['ineligible', 'connecting', 'ready', 'error'],
  ineligible: ['idle'],
  connecting: ['ready', 'error', 'canceled'],
  ready: ['collecting', 'offline', 'canceled', 'error'],
  collecting: ['processing', 'canceled', 'declined', 'error', 'offline'],
  processing: ['succeeded', 'declined', 'error', 'canceled'],
  succeeded: ['idle'],
  declined: ['ready', 'idle'],
  canceled: ['idle', 'ready'],
  offline: ['idle', 'checking_eligibility'],
  error: ['idle', 'ready', 'checking_eligibility'],
};

export function canTransitionPayment(from: PaymentStatus, to: PaymentStatus): boolean {
  return paymentTransitions[from].includes(to);
}

/**
 * Apply a payment status update in an order-tolerant way:
 * never regress from a more final state to an earlier one unless explicitly allowed.
 */
export function applyPaymentStatus(current: PaymentStatus, incoming: PaymentStatus): PaymentStatus {
  if (current === incoming) return current;
  if (canTransitionPayment(current, incoming)) return incoming;
  // Out-of-order: ignore regressive updates
  return current;
}

export function canTransitionTap(from: TapToPayState, to: TapToPayState): boolean {
  return tapTransitions[from].includes(to);
}

export function transitionTap(from: TapToPayState, to: TapToPayState): TapToPayState {
  if (!canTransitionTap(from, to)) {
    throw new Error(`Invalid Tap to Pay transition: ${from} -> ${to}`);
  }
  return to;
}
