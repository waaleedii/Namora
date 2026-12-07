import { describe, expect, it } from 'vitest';
import { APP_NAME, APP_BUNDLE_ID, brand } from './index.js';

describe('brand config', () => {
  it('keeps the Namora placeholder name in one place', () => {
    expect(APP_NAME).toBe('Namora');
    expect(brand.name).toBe(APP_NAME);
    expect(APP_BUNDLE_ID).toBe('com.example.namora');
  });
});
