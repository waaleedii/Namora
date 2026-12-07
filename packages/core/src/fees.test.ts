import { describe, expect, it } from 'vitest';
import { calculateApplicationFee } from './fees.js';

describe('calculateApplicationFee', () => {
  it('returns zero when bps and fixed are zero', () => {
    expect(calculateApplicationFee({ amountMinor: 10_000, bps: 0 })).toBe(0);
  });

  it('rounds proportional fee', () => {
    // 2.5% of 10001 = 250.025 → 250
    expect(calculateApplicationFee({ amountMinor: 10_001, bps: 250 })).toBe(250);
  });

  it('adds fixed fee', () => {
    expect(calculateApplicationFee({ amountMinor: 10_000, bps: 0, fixedMinor: 30 })).toBe(30);
  });

  it('never exceeds amount minus reserve', () => {
    expect(
      calculateApplicationFee({
        amountMinor: 100,
        bps: 1000,
        fixedMinor: 500,
        providerMinReserveMinor: 1,
      }),
    ).toBe(99);
  });
});
