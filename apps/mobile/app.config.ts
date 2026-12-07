import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Development builds only (not Expo Go) — Terminal / Tap to Pay needs custom native code.
 * Values stay aligned with @namora/config.
 *
 * Stripe Terminal Expo plugin options must be present (bare `npx expo install` without
 * options throws TypeError on `tapToPayCheck` — see official docs).
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Namora',
  slug: 'namora',
  scheme: 'namora',
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  // Expo SDK 58 defaults to the New Architecture (required by Terminal SDK).
  ios: {
    bundleIdentifier: 'com.example.namora',
    supportsTablet: false,
    infoPlist: {
      NSLocationWhenInUseUsageDescription:
        'Namora needs your location while taking tap payments, as required by the payment partner.',
      NSLocationAlwaysAndWhenInUseUsageDescription:
        'Namora needs your location while taking tap payments, as required by the payment partner.',
      NSBluetoothAlwaysUsageDescription:
        'Namora uses Bluetooth only when connecting to supported card readers.',
      NSBluetoothPeripheralUsageDescription:
        'Namora uses Bluetooth only when connecting to supported card readers.',
      NSLocalNetworkUsageDescription:
        'Namora uses the local network only when connecting to supported card readers.',
    },
  },
  android: {
    package: 'com.example.namora',
    permissions: [
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.ACCESS_FINE_LOCATION',
      'android.permission.MODIFY_AUDIO_SETTINGS',
      'android.permission.NFC',
    ],
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'Namora needs your location while taking tap payments, as required by the payment partner.',
      },
    ],
    [
      '@stripe/stripe-terminal-react-native',
      {
        bluetoothBackgroundMode: true,
        locationWhenInUsePermission:
          'Location access is required to accept payments.',
        bluetoothPeripheralPermission:
          'Bluetooth access is required to connect to supported bluetooth card readers.',
        bluetoothAlwaysUsagePermission:
          'This app uses Bluetooth to connect to supported card readers.',
        localNetworkUsagePermission:
          'This app uses the local WiFi network to connect to supported card readers.',
        appDelegate: true,
        tapToPayCheck: true,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    eas: {
      projectId: process.env.EAS_PROJECT_ID ?? 'replace-me',
    },
    tapToPayIosEnabled: process.env.TAP_TO_PAY_IOS_ENABLED === 'true',
    terminalSimulated:
      process.env.EXPO_PUBLIC_TERMINAL_SIMULATED !== 'false',
    router: {},
  },
});
