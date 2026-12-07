import { describe, expect, it } from 'vitest';
import { SERVICE_ROLE_WRITE_TABLES } from './index.js';

describe('schema invariants', () => {
  it('lists money-adjacent tables as service-role writes only', () => {
    expect(SERVICE_ROLE_WRITE_TABLES).toContain('payments');
    expect(SERVICE_ROLE_WRITE_TABLES).toContain('refunds');
    expect(SERVICE_ROLE_WRITE_TABLES).toContain('payouts');
    expect(SERVICE_ROLE_WRITE_TABLES).toContain('audit_log');
  });
});
