import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { requireOwner } from '../_shared/auth.ts';
import { writeAudit } from '../_shared/audit.ts';

serveFunction('staff-remove', async (req, requestId) => {
  if (req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'POST only', requestId);
  }
  const body = (await req.json()) as { merchantId?: string; userId: string };
  const ctx = await requireOwner(req, body.merchantId);
  if (body.userId === ctx.userId) {
    return errorResponse(req, 400, 'cannot_remove_self', 'Cannot remove yourself', requestId);
  }
  await ctx.admin
    .from('merchant_members')
    .delete()
    .eq('merchant_id', ctx.merchantId)
    .eq('user_id', body.userId);

  await writeAudit(ctx.admin, {
    actorUserId: ctx.userId,
    actorRole: ctx.role,
    merchantId: ctx.merchantId,
    action: 'staff_removed',
    entityType: 'merchant_member',
    entityId: body.userId,
    requestId,
  });

  return jsonResponse({ ok: true }, 200, req);
});
