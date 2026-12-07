import { describe, expect, it } from 'vitest';
import { asMoneyMinor, assertAmountBounds, formatMoney } from './money.js';

describe('money', () => {
  it('accepts integer minor units', () => {
    expect(asMoneyMinor(250)).toBe(250);
  });

  it('rejects non-integers', () => {
    expect(() => asMoneyMinor(1.5)).toThrow(/integer/);
  });

  it('enforces bounds', () => {
    expect(() => assertAmountBounds(50)).toThrow(/between/);
    expect(assertAmountBounds(100)).toBe(100);
  });

  it('formats AUD', () => {
    expect(formatMoney(12345, 'AUD')).toMatch(/123\.45/);
  });
});
