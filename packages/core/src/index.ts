/**
 * Domain core — Phase 1 placeholder.
 * Money utils, fee calculator, tokens, state machines and Zod schemas land in Phase 3.
 */
export const CORE_PACKAGE = '@namora/core' as const;

export type MoneyMinor = number & { readonly __brand: 'MoneyMinor' };

export function asMoneyMinor(value: number): MoneyMinor {
  if (!Number.isInteger(value)) {
    throw new Error('Amount must be an integer in minor units');
  }
  return value as MoneyMinor;
}
