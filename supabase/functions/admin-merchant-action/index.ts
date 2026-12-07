import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { requirePlatformAdmin } from '../_shared/auth.ts';
import { writeAudit } from '../_shared/audit.ts';

serveFunction('admin-merchant-action', async (req, requestId) => {
  if (req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'POST only', requestId);
  }
  const { userId, admin } = await requirePlatformAdmin(req);
  const body = (await req.json()) as {
    merchantId: string;
    action: 'suspend' | 'unsuspend' | 'set_limits' | 'set_fee';
    maxLinkAmountMinor?: number;
    staffRefundLimitMinor?: number;
    applicationFeeBps?: number;
    applicationFeeFixedMinor?: number;
  };

  const updates: Record<string, unknown> = {};
  if (body.action === 'suspend') {
    updates.suspended_by_admin = true;
    updates.status = 'suspended';
  } else if (body.action === 'unsuspend') {
    updates.suspended_by_admin = false;
  } else if (body.action === 'set_limits') {
    if (body.maxLinkAmountMinor !== undefined)
      updates.max_link_amount_minor = body.maxLinkAmountMinor;
    if (body.staffRefundLimitMinor !== undefined) {
      updates.staff_refund_limit_minor = body.staffRefundLimitMinor;
    }
  } else if (body.action === 'set_fee') {
    if (body.applicationFeeBps !== undefined) updates.application_fee_bps = body.applicationFeeBps;
    if (body.applicationFeeFixedMinor !== undefined) {
      updates.application_fee_fixed_minor = body.applicationFeeFixedMinor;
    }
  } else {
    return errorResponse(req, 400, 'unknown_action', 'Unknown admin action', requestId);
  }

  // Never move funds — suspend only blocks new payments in our app.
  const { error } = await admin.from('merchants').update(updates).eq('id', body.merchantId);
  if (error) {
    return errorResponse(req, 500, 'db_error', 'Update failed', requestId);
  }

  await writeAudit(admin, {
    actorUserId: userId,
    actorRole: 'platform_admin',
    merchantId: body.merchantId,
    action: `admin_${body.action}`,
    entityType: 'merchant',
    entityId: body.merchantId,
    requestId,
    summary: updates,
  });

  return jsonResponse({ ok: true }, 200, req);
});
