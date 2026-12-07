import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { requirePlatformAdmin } from '../_shared/auth.ts';
import { writeAudit } from '../_shared/audit.ts';

serveFunction('admin-webhook-replay', async (req, requestId) => {
  if (req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'POST only', requestId);
  }
  const { userId, admin } = await requirePlatformAdmin(req);
  const body = (await req.json()) as { eventId: string };

  const { data: event } = await admin
    .from('webhook_events')
    .select('*')
    .eq('id', body.eventId)
    .maybeSingle();
  if (!event) {
    return errorResponse(req, 404, 'not_found', 'Event not found', requestId);
  }

  // Mark for reprocessing by clearing processed status; cron/webhook worker can pick up.
  // We do not create transfers or payouts on replay.
  await admin
    .from('webhook_events')
    .update({
      status: 'received',
      error: null,
      attempts: (event.attempts ?? 0) + 1,
      processed_at: null,
    })
    .eq('id', event.id);

  await writeAudit(admin, {
    actorUserId: userId,
    actorRole: 'platform_admin',
    action: 'webhook_replay',
    entityType: 'webhook_event',
    entityId: event.id,
    requestId,
    summary: { eventType: event.event_type },
  });

  return jsonResponse({ ok: true, eventId: event.id }, 200, req);
});
