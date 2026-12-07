import { describe, expect, it } from 'vitest';
import { generatePublicToken, hashToken } from './tokens.js';

describe('tokens', () => {
  it('generates high-entropy URL-safe tokens', () => {
    const a = generatePublicToken();
    const b = generatePublicToken();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThanOrEqual(22);
    expect(a).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it('rejects low entropy', () => {
    expect(() => generatePublicToken(8)).toThrow(/128 bits/);
  });

  it('hashes stably', () => {
    expect(hashToken('abc')).toBe(hashToken('abc'));
    expect(hashToken('abc')).not.toBe(hashToken('abd'));
  });
});
