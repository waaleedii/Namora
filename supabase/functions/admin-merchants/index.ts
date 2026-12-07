import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { requirePlatformAdmin } from '../_shared/auth.ts';

serveFunction('admin-merchants', async (req, requestId) => {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'GET or POST', requestId);
  }
  const { admin } = await requirePlatformAdmin(req);
  const q =
    req.method === 'GET'
      ? new URL(req.url).searchParams.get('q')
      : ((await req.json().catch(() => ({}))) as { q?: string }).q;

  let query = admin
    .from('merchants')
    .select(
      'id, business_name, country, status, charges_enabled, payouts_enabled, suspended_by_admin, created_at, application_fee_bps',
    )
    .order('created_at', { ascending: false })
    .limit(100);
  if (q) query = query.ilike('business_name', `%${q}%`);
  const { data, error } = await query;
  if (error) {
    return errorResponse(req, 500, 'db_error', 'Could not list merchants', requestId);
  }
  return jsonResponse({ merchants: data ?? [] }, 200, req);
});
