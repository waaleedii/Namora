import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.47.10';

export async function writeAudit(
  admin: SupabaseClient,
  entry: {
    actorUserId?: string | null;
    actorRole?: string | null;
    merchantId?: string | null;
    action: string;
    entityType?: string | null;
    entityId?: string | null;
    summary?: Record<string, unknown> | null;
    ip?: string | null;
    userAgent?: string | null;
    requestId?: string | null;
  },
): Promise<void> {
  await admin.from('audit_log').insert({
    actor_user_id: entry.actorUserId ?? null,
    actor_role: entry.actorRole ?? null,
    merchant_id: entry.merchantId ?? null,
    action: entry.action,
    entity_type: entry.entityType ?? null,
    entity_id: entry.entityId ?? null,
    summary: entry.summary ?? null,
    ip: entry.ip ?? null,
    user_agent: entry.userAgent ?? null,
    request_id: entry.requestId ?? null,
  });
}
