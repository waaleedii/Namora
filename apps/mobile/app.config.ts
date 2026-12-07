import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Development builds only (not Expo Go) — Terminal / Tap to Pay needs custom native code.
 * Values stay aligned with @namora/config.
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
    // Terminal SDK config plugin lands in Phase 8 with required options.
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    eas: {
      projectId: process.env.EAS_PROJECT_ID ?? 'replace-me',
    },
    tapToPayIosEnabled: process.env.TAP_TO_PAY_IOS_ENABLED === 'true',
    router: {},
  },
});
