import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { serviceClient } from '../_shared/supabase.ts';

serveFunction('pay-request-view', async (req, requestId) => {
  if (req.method !== 'POST' && req.method !== 'GET') {
    return errorResponse(req, 405, 'method_not_allowed', 'GET or POST', requestId);
  }

  const token =
    req.method === 'GET'
      ? new URL(req.url).searchParams.get('token')
      : ((await req.json().catch(() => ({}))) as { token?: string }).token;

  if (!token) {
    return errorResponse(req, 400, 'missing_token', 'token required', requestId);
  }

  const admin = serviceClient();
  const { data, error } = await admin.rpc('get_pay_request', { token });
  if (error) {
    return errorResponse(req, 500, 'db_error', 'Could not load payment request', requestId);
  }
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) {
    return errorResponse(req, 404, 'not_found', 'Payment request not found', requestId);
  }

  await admin
    .from('payment_requests')
    .update({
      viewed_at: new Date().toISOString(),
      status: row.status === 'pending' ? 'viewed' : row.status,
    })
    .eq('public_token', token)
    .in('status', ['pending', 'viewed']);

  return jsonResponse({ ...row }, 200, req);
});
