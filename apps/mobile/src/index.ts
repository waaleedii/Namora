import { APP_NAME, APP_BUNDLE_ID, APP_SCHEME } from '@namora/config';

/**
 * Phase 1 stub for the merchant mobile app.
 * Stack (locked): Expo + React Native with development builds (expo prebuild / EAS).
 * Not Expo Go — Terminal SDK needs custom native code. Full screens in Phase 7–8.
 */
export const mobileStack = {
  framework: 'react-native' as const,
  runtime: 'expo' as const,
  build: 'development-build' as const,
  expoGo: false,
};

export function mobileAppLabel(): string {
  return `${APP_NAME} Mobile (${APP_BUNDLE_ID}, scheme ${APP_SCHEME})`;
}
