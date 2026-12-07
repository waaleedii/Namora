import Constants from 'expo-constants';
import { Platform } from 'react-native';

type Extra = {
  tapToPayIosEnabled?: boolean;
  terminalSimulated?: boolean;
};

function extra(): Extra {
  return (Constants.expoConfig?.extra ?? {}) as Extra;
}

/** Real Tap to Pay on iPhone stays off until Apple entitlement + flag. */
export function isTapToPayIosEnabled(): boolean {
  return extra().tapToPayIosEnabled === true;
}

/**
 * Prefer simulated reader in development and whenever iOS real path is locked.
 * Set EXPO_PUBLIC_TERMINAL_SIMULATED=false for physical-device Android testing.
 */
export function useSimulatedReader(): boolean {
  if (Platform.OS === 'ios' && !isTapToPayIosEnabled()) return true;
  if (extra().terminalSimulated === false) return false;
  return true;
}

export function iosRealTapBlockedMessage(): string | null {
  if (Platform.OS !== 'ios') return null;
  if (isTapToPayIosEnabled()) return null;
  return 'Tap to Pay on iPhone is behind TAP_TO_PAY_IOS_ENABLED until the Apple entitlement is approved. This build uses the simulated reader.';
}
