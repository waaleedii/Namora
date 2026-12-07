import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { requireUser } from '../_shared/auth.ts';
import { serviceClient } from '../_shared/supabase.ts';
import { writeAudit } from '../_shared/audit.ts';

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

serveFunction('staff-accept', async (req, requestId) => {
  if (req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'POST only', requestId);
  }
  const body = (await req.json()) as { token: string };
  const { userId, email } = await requireUser(req);
  const admin = serviceClient();
  const tokenHash = await sha256Hex(body.token);
  const { data: invite } = await admin
    .from('staff_invites')
    .select('*')
    .eq('token_hash', tokenHash)
    .is('accepted_at', null)
    .maybeSingle();
  if (!invite || new Date(invite.expires_at) < new Date()) {
    return errorResponse(req, 410, 'invite_invalid', 'Invite is invalid or expired', requestId);
  }
  if (email && invite.email.toLowerCase() !== email.toLowerCase()) {
    return errorResponse(req, 403, 'email_mismatch', 'Sign in with the invited email', requestId);
  }

  await admin.from('merchant_members').upsert({
    merchant_id: invite.merchant_id,
    user_id: userId,
    role: invite.role,
  });
  await admin
    .from('staff_invites')
    .update({ accepted_at: new Date().toISOString() })
    .eq('id', invite.id);

  await writeAudit(admin, {
    actorUserId: userId,
    actorRole: invite.role,
    merchantId: invite.merchant_id,
    action: 'staff_accepted',
    entityType: 'staff_invite',
    entityId: invite.id,
    requestId,
  });

  return jsonResponse({ merchantId: invite.merchant_id, role: invite.role }, 200, req);
});
