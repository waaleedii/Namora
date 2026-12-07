/**
 * Single source of truth for product naming / identifiers.
 * Change APP_NAME here (and matching .env) to rebrand.
 */
export const APP_NAME = 'Namora' as const;
export const APP_SLUG = 'namora' as const;
export const APP_BUNDLE_ID = 'com.example.namora' as const;
export const APP_DOMAIN = 'app.example.com' as const;
export const APP_SCHEME = 'namora' as const;

export const DEFAULT_CURRENCY = 'AUD' as const;
export const MIN_PAYMENT_MINOR = 100;
export const MAX_PAYMENT_MINOR = 500_000;

/** Direct charges with application fee — destination is off until legal advice. */
export const DEFAULT_CHARGE_MODEL = 'direct' as const;

export const ENABLED_PROVIDERS_DEFAULT = ['stripe_connect_au'] as const;

/** iPhone Tap to Pay stays off until Apple entitlement is approved. */
export const TAP_TO_PAY_IOS_ENABLED_DEFAULT = false;

export type AppBrand = {
  name: typeof APP_NAME;
  slug: typeof APP_SLUG;
  bundleId: typeof APP_BUNDLE_ID;
  domain: typeof APP_DOMAIN;
  scheme: typeof APP_SCHEME;
};

export const brand: AppBrand = {
  name: APP_NAME,
  slug: APP_SLUG,
  bundleId: APP_BUNDLE_ID,
  domain: APP_DOMAIN,
  scheme: APP_SCHEME,
};
