export type PaymentStatus =
  | 'requires_payment'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'canceled'
  | 'refunded'
  | 'partially_refunded'
  | 'disputed';

/** Full Tap to Pay UI states from BUILD_PROMPT §6.4 */
export type TapToPayState =
  | 'unsupported_device'
  | 'permissions_needed'
  | 'onboarding_incomplete'
  | 'idle'
  | 'initializing_sdk'
  | 'discovering_reader'
  | 'connecting_reader'
  | 'reader_ready'
  | 'awaiting_amount'
  | 'creating_payment_intent'
  | 'awaiting_tap'
  | 'reading_card'
  | 'processing'
  | 'requires_pin'
  | 'pin_entry'
  | 'succeeded'
  | 'declined'
  | 'retry_other_method'
  | 'canceled'
  | 'error'
  | 'update_required'
  | 'offline';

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

const tapTransitions: Record<TapToPayState, readonly TapToPayState[]> = {
  unsupported_device: ['idle'],
  permissions_needed: ['idle', 'initializing_sdk', 'offline', 'error'],
  onboarding_incomplete: ['idle'],
  idle: [
    'permissions_needed',
    'onboarding_incomplete',
    'unsupported_device',
    'initializing_sdk',
    'offline',
    'update_required',
  ],
  initializing_sdk: ['discovering_reader', 'error', 'offline', 'canceled'],
  discovering_reader: ['connecting_reader', 'error', 'offline', 'canceled', 'unsupported_device'],
  connecting_reader: ['reader_ready', 'error', 'canceled', 'offline'],
  reader_ready: ['awaiting_amount', 'offline', 'canceled', 'error', 'update_required'],
  awaiting_amount: ['creating_payment_intent', 'canceled', 'offline', 'error', 'reader_ready'],
  creating_payment_intent: ['awaiting_tap', 'error', 'canceled', 'offline', 'retry_other_method'],
  awaiting_tap: [
    'reading_card',
    'processing',
    'canceled',
    'error',
    'offline',
    'requires_pin',
    'declined',
  ],
  reading_card: [
    'processing',
    'requires_pin',
    'pin_entry',
    'declined',
    'canceled',
    'error',
    'offline',
  ],
  processing: [
    'succeeded',
    'declined',
    'error',
    'canceled',
    'requires_pin',
    'pin_entry',
    'retry_other_method',
  ],
  requires_pin: ['pin_entry', 'processing', 'declined', 'canceled', 'error'],
  pin_entry: ['processing', 'succeeded', 'declined', 'canceled', 'error'],
  succeeded: ['idle', 'awaiting_amount', 'reader_ready'],
  declined: ['awaiting_tap', 'awaiting_amount', 'retry_other_method', 'reader_ready', 'idle'],
  retry_other_method: ['awaiting_amount', 'idle', 'reader_ready'],
  canceled: ['idle', 'reader_ready', 'awaiting_amount'],
  error: ['idle', 'reader_ready', 'awaiting_amount', 'initializing_sdk'],
  update_required: ['idle'],
  offline: ['idle', 'permissions_needed'],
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

/** Soft transition used by the UI: stay put if the edge is illegal. */
export function tryTransitionTap(from: TapToPayState, to: TapToPayState): TapToPayState {
  return canTransitionTap(from, to) ? to : from;
}
