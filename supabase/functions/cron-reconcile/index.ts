import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { serviceClient } from '../_shared/supabase.ts';
import { log } from '../_shared/logger.ts';

serveFunction('cron-reconcile', async (req, requestId) => {
  // Prefer scheduled secret header when present.
  const cronSecret = Deno.env.get('CRON_SECRET');
  if (cronSecret && req.headers.get('x-cron-secret') !== cronSecret) {
    return errorResponse(req, 401, 'unauthorized', 'Unauthorized', requestId);
  }

  const admin = serviceClient();
  const now = new Date().toISOString();

  const { data: expired, error } = await admin
    .from('payment_requests')
    .update({ status: 'expired' })
    .in('status', ['pending', 'viewed'])
    .lt('expires_at', now)
    .select('id');

  if (error) {
    log('error', 'expire requests failed', { requestId });
    return errorResponse(req, 500, 'db_error', 'Reconcile failed', requestId);
  }

  // Full provider reconciliation of last 48h payments/payouts requires Stripe keys
  // and is best-effort; detailed sync lands when test keys are configured.
  log('info', 'cron-reconcile completed', {
    requestId,
    expiredCount: expired?.length ?? 0,
  });

  return jsonResponse({ ok: true, expiredCount: expired?.length ?? 0 }, 200, req);
});
