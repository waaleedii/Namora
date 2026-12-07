/**
 * application_fee = round(amount * bps / 10000) + fixed
 * Never more than amount minus a provider minimum reserve (default 1 minor unit).
 */
export function calculateApplicationFee(input: {
  amountMinor: number;
  bps: number;
  fixedMinor?: number;
  /** Leave at least this much for the provider/merchant net. */
  providerMinReserveMinor?: number;
}): number {
  const { amountMinor, bps, fixedMinor = 0, providerMinReserveMinor = 1 } = input;
  if (!Number.isInteger(amountMinor) || amountMinor <= 0) {
    throw new Error('amountMinor must be a positive integer');
  }
  if (!Number.isInteger(bps) || bps < 0 || bps > 1000) {
    throw new Error('bps must be an integer between 0 and 1000');
  }
  if (!Number.isInteger(fixedMinor) || fixedMinor < 0) {
    throw new Error('fixedMinor must be a non-negative integer');
  }

  const proportional = Math.round((amountMinor * bps) / 10_000);
  let fee = proportional + fixedMinor;
  const maxFee = Math.max(0, amountMinor - providerMinReserveMinor);
  if (fee > maxFee) fee = maxFee;
  return fee;
}
