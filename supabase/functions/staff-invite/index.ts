import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { requireOwner } from '../_shared/auth.ts';
import { writeAudit } from '../_shared/audit.ts';

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

serveFunction('staff-invite', async (req, requestId) => {
  if (req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'POST only', requestId);
  }
  const body = (await req.json()) as {
    merchantId?: string;
    email: string;
    role?: 'owner' | 'staff';
  };
  const ctx = await requireOwner(req, body.merchantId);
  const tokenBytes = new Uint8Array(18);
  crypto.getRandomValues(tokenBytes);
  const token = btoa(String.fromCharCode(...tokenBytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  const tokenHash = await sha256Hex(token);
  const expiresAt = new Date(Date.now() + 7 * 24 * 3600_000).toISOString();

  const { data: invite, error } = await ctx.admin
    .from('staff_invites')
    .insert({
      merchant_id: ctx.merchantId,
      email: body.email.toLowerCase(),
      role: body.role ?? 'staff',
      token_hash: tokenHash,
      expires_at: expiresAt,
      created_by: ctx.userId,
    })
    .select('*')
    .single();
  if (error || !invite) {
    return errorResponse(req, 500, 'db_error', 'Could not create invite', requestId);
  }

  await writeAudit(ctx.admin, {
    actorUserId: ctx.userId,
    actorRole: ctx.role,
    merchantId: ctx.merchantId,
    action: 'staff_invited',
    entityType: 'staff_invite',
    entityId: invite.id,
    requestId,
    summary: { email: body.email, role: body.role ?? 'staff' },
  });

  const appUrl = Deno.env.get('NEXT_PUBLIC_APP_URL') ?? 'https://app.example.com';
  return jsonResponse(
    {
      id: invite.id,
      inviteUrl: `${appUrl}/invite/${token}`,
      expiresAt,
    },
    200,
    req,
  );
});
