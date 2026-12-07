import { describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({
  Platform: { OS: 'android', Version: 34 },
}));

describe('checkSoftEligibility', () => {
  it('flags offline', async () => {
    const { checkSoftEligibility } = await import('./eligibility');
    const r = checkSoftEligibility({ online: false });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.state).toBe('offline');
  });

  it('allows modern Android when online', async () => {
    const { checkSoftEligibility } = await import('./eligibility');
    const r = checkSoftEligibility({ online: true, androidApiLevel: 34 });
    expect(r.ok).toBe(true);
  });

  it('rejects old Android', async () => {
    const { checkSoftEligibility } = await import('./eligibility');
    const r = checkSoftEligibility({ online: true, androidApiLevel: 30 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.state).toBe('unsupported_device');
  });
});
