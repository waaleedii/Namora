import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.47.10';

export type RateLimitResult = { allowed: boolean; retryAfterSec: number };

/**
 * Postgres-backed fixed window counter.
 * key examples: `pay-session:ip:1.2.3.4`, `link-create:merchant:uuid`
 */
export async function checkRateLimit(
  admin: SupabaseClient,
  key: string,
  limit: number,
  windowSec = 60,
): Promise<RateLimitResult> {
  const windowStart = new Date(
    Math.floor(Date.now() / (windowSec * 1000)) * windowSec * 1000,
  ).toISOString();

  const { data: existing } = await admin
    .from('rate_limits')
    .select('count')
    .eq('key', key)
    .eq('window_start', windowStart)
    .maybeSingle();

  const count = (existing?.count as number | undefined) ?? 0;
  if (count >= limit) {
    return { allowed: false, retryAfterSec: windowSec };
  }

  if (existing) {
    await admin
      .from('rate_limits')
      .update({ count: count + 1 })
      .eq('key', key)
      .eq('window_start', windowStart);
  } else {
    await admin.from('rate_limits').insert({ key, window_start: windowStart, count: 1 });
  }

  return { allowed: true, retryAfterSec: 0 };
}
