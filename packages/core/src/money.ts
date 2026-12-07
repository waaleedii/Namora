import { MAX_PAYMENT_MINOR, MIN_PAYMENT_MINOR } from '@namora/config';

export type Currency = 'AUD' | 'PKR';

export type MoneyMinor = number & { readonly __brand: 'MoneyMinor' };

export function asMoneyMinor(value: number): MoneyMinor {
  if (!Number.isInteger(value)) {
    throw new Error('Amount must be an integer in minor units');
  }
  return value as MoneyMinor;
}

export function assertAmountBounds(
  amountMinor: number,
  opts?: { min?: number; max?: number },
): MoneyMinor {
  const min = opts?.min ?? MIN_PAYMENT_MINOR;
  const max = opts?.max ?? MAX_PAYMENT_MINOR;
  if (!Number.isInteger(amountMinor) || amountMinor < min || amountMinor > max) {
    throw new Error(`Amount must be between ${min} and ${max} minor units`);
  }
  return asMoneyMinor(amountMinor);
}

/** Format minor units for display (en-AU style). */
export function formatMoney(amountMinor: number, currency: Currency, locale = 'en-AU'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'symbol',
  }).format(amountMinor / 100);
}

export function currencyForCountry(country: 'AU' | 'PK'): Currency {
  return country === 'PK' ? 'PKR' : 'AUD';
}
