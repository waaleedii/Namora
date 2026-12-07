import { expect, test } from '@playwright/test';

test.describe('Namora web smoke (demo mode)', () => {
  test('marketing home exposes brand and CTAs', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByText('Namora', { exact: true }).first()).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: 'Get started' })).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: 'Sign in' })).toBeVisible();
    await expect(
      page.getByText('Payments processed by our licensed payment partner.'),
    ).toBeVisible();
  });

  test('legal templates render', async ({ page }) => {
    await page.goto('/privacy');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.goto('/terms');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('demo pay page loads without Supabase', async ({ page }) => {
    await page.goto('/pay/demo_smoke_token');
    await expect(page.getByText('Demo Merchant')).toBeVisible();
    await expect(page.getByText(/A\$25\.00|25\.00/)).toBeVisible();
    await expect(
      page.getByText('Payments processed by our licensed payment partner.'),
    ).toBeVisible();
  });

  test('login form is labelled', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
  });
});
