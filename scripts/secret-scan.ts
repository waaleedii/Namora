#!/usr/bin/env tsx
/**
 * CI check: fail if the repo contains live Stripe keys or obvious secret literals.
 * Placeholders in .env.example are allowed.
 */
import { execFileSync } from 'node:child_process';

const patterns: { name: string; regex: string }[] = [
  { name: 'Stripe live secret key', regex: String.raw`sk_live_[0-9a-zA-Z]+` },
  { name: 'Stripe live publishable key', regex: String.raw`pk_live_[0-9a-zA-Z]{20,}` },
  { name: 'Webhook secret literal (non-placeholder)', regex: String.raw`whsec_[A-Za-z0-9]{16,}` },
  {
    name: 'service_role JWT-looking literal',
    regex: String.raw`service_role["']?\s*[:=]\s*["']eyJ[A-Za-z0-9_-]+\.`,
  },
];

const pathspecs = [
  '.',
  ':!.env.example',
  ':!**/node_modules/**',
  ':!**/.git/**',
  ':!pnpm-lock.yaml',
  ':!**/dist/**',
  ':!**/.next/**',
];

const allowPathSubstrings = [
  'secret-scan.ts',
  'check-env.ts',
  'NEEDS_HUMAN.md',
  'DECISIONS.md',
  'SECURITY.md',
  'RUNBOOK.md',
  '.env.example',
];

let failed = false;

for (const pattern of patterns) {
  let out = '';
  try {
    out = execFileSync('git', ['grep', '-nE', '-e', pattern.regex, '--', ...pathspecs], {
      encoding: 'utf8',
    }).trim();
  } catch (err) {
    const status = (err as { status?: number }).status;
    if (status === 1) {
      continue;
    }
    throw err;
  }

  if (!out) continue;

  const lines = out.split('\n').filter((line) => {
    if (allowPathSubstrings.some((s) => line.includes(s))) return false;
    if (line.includes('replace-me')) return false;
    if (line.includes('whsec_replace_me')) return false;
    return true;
  });

  if (lines.length > 0) {
    failed = true;
    console.error(`secret-scan FAIL: ${pattern.name}`);
    for (const line of lines.slice(0, 20)) console.error(`  ${line}`);
  }
}

if (failed) {
  console.error('Remove secret literals. Use .env.example placeholders only.');
  process.exit(1);
}

console.log('secret-scan OK');
