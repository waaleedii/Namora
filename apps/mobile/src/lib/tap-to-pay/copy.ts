import type { TapToPayState } from '@namora/core';

export function tapStateTitle(state: TapToPayState): string {
  switch (state) {
    case 'unsupported_device':
      return 'This phone can’t take taps';
    case 'permissions_needed':
      return 'Location needed';
    case 'onboarding_incomplete':
      return 'Finish business verification';
    case 'idle':
      return 'Tap to Pay';
    case 'initializing_sdk':
      return 'Starting…';
    case 'discovering_reader':
      return 'Looking for reader…';
    case 'connecting_reader':
      return 'Connecting…';
    case 'reader_ready':
      return 'Ready';
    case 'awaiting_amount':
      return 'Enter amount';
    case 'creating_payment_intent':
      return 'Preparing payment…';
    case 'awaiting_tap':
      return 'Ask customer to tap';
    case 'reading_card':
      return 'Reading card…';
    case 'processing':
      return 'Processing…';
    case 'requires_pin':
    case 'pin_entry':
      return 'PIN required';
    case 'succeeded':
      return 'Payment succeeded';
    case 'declined':
      return 'Payment declined';
    case 'retry_other_method':
      return 'Try another way';
    case 'canceled':
      return 'Canceled';
    case 'error':
      return 'Something went wrong';
    case 'update_required':
      return 'Update required';
    case 'offline':
      return 'You’re offline';
    default:
      return 'Tap to Pay';
  }
}

export function tapStateBody(state: TapToPayState, detail?: string): string {
  const base: Record<TapToPayState, string> = {
    unsupported_device:
      'Send a payment link instead, or use a supported phone with NFC.',
    permissions_needed:
      'Location must be on while taking tap payments. We never sell this data.',
    onboarding_incomplete:
      'Verify your business before taking taps. Open Verify business from Home.',
    idle: 'Connect the reader, then take a contactless payment.',
    initializing_sdk: 'Preparing the payment reader on this device.',
    discovering_reader: 'Searching for Tap to Pay on this phone.',
    connecting_reader: 'Almost ready — connecting the reader.',
    reader_ready: 'Reader connected. Enter an amount to take a tap.',
    awaiting_amount: 'Amounts are in AUD. Tips can be enabled in Settings later.',
    creating_payment_intent: 'Creating a secure payment with our payment partner.',
    awaiting_tap: 'Hold the customer’s card or phone near the top of this device.',
    reading_card: 'Keep the card or phone still…',
    processing: 'Authorising with our payment partner.',
    requires_pin: 'Ask the customer to enter their PIN on this phone.',
    pin_entry: 'Waiting for PIN entry.',
    succeeded: 'Final status is confirmed by our payment partner webhook.',
    declined: 'Try another card, or send a payment link.',
    retry_other_method: 'Suggest another card or create a payment link.',
    canceled: 'No charge was made.',
    error: 'Check the connection and try again, or send a payment link.',
    update_required:
      'This phone needs an OS or security update before tap payments can continue.',
    offline: 'Tap payments need internet. Send a payment link while offline.',
  };
  return detail ? `${base[state]}\n\n${detail}` : base[state];
}
