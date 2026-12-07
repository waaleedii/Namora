#!/usr/bin/env tsx
/**
 * Validates required env vars per surface and refuses live Stripe keys
 * unless ALLOW_LIVE_KEYS=true (default unset / false).
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

type Surface = 'root' | 'web' | 'mobile' | 'edge' | 'all';

const args = process.argv.slice(2);
const surfaceArg = (args.find((a) => a.startsWith('--surface='))?.split('=')[1] ??
  'all') as Surface;

function loadDotEnv(): void {
  const path = resolve(process.cwd(), '.env');
  if (!existsSync(path)) return;
  const text = readFileSync(path, 'utf8');
  for (const line of text.split('\n')) {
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

const shared = ['APP_NAME', 'APP_SLUG', 'DEFAULT_CURRENCY', 'CHARGE_MODEL', 'ENABLED_PROVIDERS'];
const web = [
  'NEXT_PUBLIC_APP_URL',
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY',
];
const mobile = [
  'EXPO_PUBLIC_SUPABASE_URL',
  'EXPO_PUBLIC_SUPABASE_ANON_KEY',
  'EXPO_PUBLIC_API_BASE_URL',
  'EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY',
  'EXPO_PUBLIC_APP_SCHEME',
];
const edge = [
  'SUPABASE_SERVICE_ROLE_KEY',
  'STRIPE_SECRET_KEY',
  'STRIPE_WEBHOOK_SECRET',
  'STRIPE_CONNECT_WEBHOOK_SECRET',
  'STRIPE_API_VERSION',
];

function requiredFor(surface: Surface): string[] {
  if (surface === 'root') return shared;
  if (surface === 'web') return [...shared, ...web];
  if (surface === 'mobile') return [...shared, ...mobile];
  if (surface === 'edge') return [...shared, ...edge];
  return [...new Set([...shared, ...web, ...mobile, ...edge])];
}

const missing: string[] = [];
for (const key of requiredFor(surfaceArg)) {
  const value = process.env[key];
  if (!value || value.includes('replace-me') || value.includes('YOUR-PROJECT')) {
    missing.push(key);
  }
}

const secret = process.env.STRIPE_SECRET_KEY ?? '';
const allowLive = process.env.ALLOW_LIVE_KEYS === 'true';
if (secret.startsWith('sk_live_') && !allowLive) {
  console.error(
    'Refusing to start: STRIPE_SECRET_KEY is a live key. Use test mode (sk_test_…) or set ALLOW_LIVE_KEYS=true after human approval.',
  );
  process.exit(1);
}

if (missing.length > 0) {
  console.error(`Missing or placeholder env for surface="${surfaceArg}":`);
  for (const key of missing) console.error(`  - ${key}`);
  console.error('Copy .env.example → .env and fill test-mode values. See NEEDS_HUMAN.md.');
  process.exit(1);
}

console.log(`check-env OK (surface=${surfaceArg}, stripe=test-or-approved)`);
