/**
 * Expo config skeleton — expanded in Phase 7 with Terminal SDK config plugin.
 * Development builds only (not Expo Go).
 * Values must stay in sync with `@namora/config` (APP_NAME / slug / bundle id).
 */
const APP_NAME = 'Namora';
const APP_SLUG = 'namora';
const APP_BUNDLE_ID = 'com.example.namora';
const APP_SCHEME = 'namora';

const config = {
  name: APP_NAME,
  slug: APP_SLUG,
  scheme: APP_SCHEME,
  version: '0.1.0',
  orientation: 'portrait' as const,
  userInterfaceStyle: 'automatic' as const,
  ios: {
    bundleIdentifier: APP_BUNDLE_ID,
    supportsTablet: false,
  },
  android: {
    package: APP_BUNDLE_ID,
  },
  plugins: [] as string[],
  extra: {
    eas: {
      projectId: process.env.EAS_PROJECT_ID ?? 'replace-me',
    },
    tapToPayIosEnabled: process.env.TAP_TO_PAY_IOS_ENABLED === 'true',
  },
};

export default config;
