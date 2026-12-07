import { Platform } from 'react-native';
import type { TapToPayState } from '@namora/core';

export type EligibilityResult =
  | { ok: true }
  | { ok: false; state: Extract<TapToPayState, 'unsupported_device' | 'offline'>; reason: string };

/**
 * Soft client-side eligibility checks. Stripe SDK still performs authoritative
 * device checks; this only gates obviously unsupported environments early.
 */
export function checkSoftEligibility(opts: {
  online: boolean;
  androidApiLevel?: number | null;
}): EligibilityResult {
  if (!opts.online) {
    return {
      ok: false,
      state: 'offline',
      reason:
        'Tap payments need an internet connection. Send a payment link instead, or try again when you are online.',
    };
  }

  if (Platform.OS === 'web') {
    return {
      ok: false,
      state: 'unsupported_device',
      reason: 'This phone can’t take tap payments. Send a payment link instead.',
    };
  }

  if (Platform.OS === 'android') {
    const level = opts.androidApiLevel ?? guessAndroidApiLevel();
    // Android 13 = API 33
    if (level !== null && level < 33) {
      return {
        ok: false,
        state: 'unsupported_device',
        reason:
          'This Android version can’t take tap payments. Use Android 13 or later, or send a payment link instead.',
      };
    }
  }

  return { ok: true };
}

function guessAndroidApiLevel(): number | null {
  if (Platform.OS !== 'android') return null;
  const v = typeof Platform.Version === 'number' ? Platform.Version : Number(Platform.Version);
  return Number.isFinite(v) ? v : null;
}
