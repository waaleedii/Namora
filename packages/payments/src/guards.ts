import type { ForbiddenProviderMethods, PaymentProvider } from './types.js';

const FORBIDDEN: ForbiddenProviderMethods[] = [
  'transfer',
  'createPayout',
  'topUp',
  'holdFunds',
  'releaseFunds',
];

/**
 * Runtime assertion used in tests: default configuration must not expose
 * methods that would move funds from the platform account.
 */
export function assertNoPlatformFundMovementMethods(provider: PaymentProvider): void {
  const record = provider as unknown as Record<string, unknown>;
  for (const method of FORBIDDEN) {
    if (typeof record[method] === 'function') {
      throw new Error(
        `PaymentProvider must not implement ${method}() — platform must not hold or move merchant funds`,
      );
    }
  }
}

export function listForbiddenMethods(): readonly string[] {
  return FORBIDDEN;
}
