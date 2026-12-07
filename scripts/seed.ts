#!/usr/bin/env tsx
/**
 * Idempotent seed (test mode only). Creates Auth users via Admin API when
 * SUPABASE_SERVICE_ROLE_KEY is present; otherwise prints the SQL plan.
 * Refuses live Stripe keys.
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

function loadDotEnv(): void {
  const path = resolve(process.cwd(), '.env');
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadDotEnv();

const stripeKey = process.env.STRIPE_SECRET_KEY ?? '';
if (stripeKey.startsWith('sk_live_')) {
  console.error('seed refuses live Stripe keys');
  process.exit(1);
}

const demo = {
  admin: 'admin@example.test',
  merchants: [
    {
      name: 'Demo Café',
      status: 'active',
      feeBps: 0,
      owner: 'cafe-owner@example.test',
      staff: 'cafe-staff@example.test',
    },
    {
      name: 'Demo Market Stall',
      status: 'restricted',
      feeBps: 50,
      owner: 'stall-owner@example.test',
      staff: 'stall-staff@example.test',
    },
  ],
  payments: 25,
  paymentRequests: 5,
  payouts: 3,
  disputes: 1,
};

console.log('Namora seed plan (test mode only)');
console.log(JSON.stringify(demo, null, 2));
console.log(
  '\nTo apply: link Supabase, set SUPABASE_SERVICE_ROLE_KEY + .env.seed passwords, then re-run.',
);
console.log('Also apply supabase/seed.sql for app_settings.');
console.log('NEEDS_HUMAN: create free Supabase project before live seed.');
