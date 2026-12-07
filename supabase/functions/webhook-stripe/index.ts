import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { serviceClient } from '../_shared/supabase.ts';
import { loadProviderConfig, assertTestModeOrApproved } from '../_shared/provider.ts';
import { applyPaymentStatus } from '../_shared/vendor/payment-status.ts';
import Stripe from 'https://esm.sh/stripe@17.4.0?target=deno';

serveFunction('webhook-stripe', async (req, requestId) => {
  if (req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'POST only', requestId);
  }

  const cfg = loadProviderConfig();
  assertTestModeOrApproved(cfg.stripeSecretKey);
  const rawBody = await req.text();
  const signature = req.headers.get('stripe-signature') ?? '';

  const stripe = new Stripe(cfg.stripeSecretKey || 'sk_test_placeholder', {
    apiVersion: cfg.stripeApiVersion as Stripe.LatestApiVersion,
    httpClient: Stripe.createFetchHttpClient(),
  });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, cfg.webhookSecret);
  } catch {
    if (!cfg.connectWebhookSecret) {
      return errorResponse(req, 400, 'bad_signature', 'Invalid signature', requestId);
    }
    try {
      event = stripe.webhooks.constructEvent(rawBody, signature, cfg.connectWebhookSecret);
    } catch {
      return errorResponse(req, 400, 'bad_signature', 'Invalid signature', requestId);
    }
  }

  const admin = serviceClient();

  // Idempotency: unique event id
  const { error: insertError } = await admin.from('webhook_events').insert({
    id: event.id,
    provider: 'stripe_connect_au',
    event_type: event.type,
    connected_account_id: event.account ?? null,
    payload: event as unknown as Record<string, unknown>,
    status: 'received',
  });

  if (insertError) {
    // Already processed / duplicate
    if (insertError.code === '23505') {
      return jsonResponse({ received: true, duplicate: true }, 200, req);
    }
    return errorResponse(req, 500, 'db_error', 'Could not store event', requestId);
  }

  try {
    await processEvent(admin, event);
    await admin
      .from('webhook_events')
      .update({ status: 'processed', processed_at: new Date().toISOString() })
      .eq('id', event.id);
  } catch (e) {
    const message = e instanceof Error ? e.message : 'processing_failed';
    const ignored = message === 'ignored';
    await admin
      .from('webhook_events')
      .update({
        status: ignored ? 'ignored' : 'failed',
        error: ignored ? null : message,
        processed_at: new Date().toISOString(),
        attempts: 1,
      })
      .eq('id', event.id);
  }

  return jsonResponse({ received: true }, 200, req);
});

async function processEvent(
  admin: ReturnType<typeof serviceClient>,
  event: Stripe.Event,
): Promise<void> {
  const accountId = event.account ?? null;
  const obj = event.data.object as Record<string, unknown>;

  switch (event.type) {
    case 'account.updated': {
      if (!accountId && typeof obj.id === 'string') {
        // platform account — ignore for merchant sync
      }
      const providerAccountId = accountId ?? (obj.id as string);
      const { data: pa } = await admin
        .from('provider_accounts')
        .select('*')
        .eq('provider_account_id', providerAccountId)
        .maybeSingle();
      if (!pa) return;
      const chargesEnabled = Boolean(obj.charges_enabled);
      const payoutsEnabled = Boolean(obj.payouts_enabled);
      const requirements = obj.requirements as
        { currently_due?: string[]; disabled_reason?: string | null } | undefined;
      let status = 'in_progress';
      if (chargesEnabled && payoutsEnabled) status = 'active';
      else if (requirements?.disabled_reason) status = 'disabled';
      else if ((requirements?.currently_due?.length ?? 0) > 0) status = 'restricted';
      await admin
        .from('provider_accounts')
        .update({
          requirements_due: requirements?.currently_due ?? [],
          disabled_reason: requirements?.disabled_reason ?? null,
          details_submitted: Boolean(obj.details_submitted),
          last_synced_at: new Date().toISOString(),
        })
        .eq('id', pa.id);
      await admin
        .from('merchants')
        .update({
          status,
          charges_enabled: chargesEnabled,
          payouts_enabled: payoutsEnabled,
        })
        .eq('id', pa.merchant_id);
      return;
    }
    case 'payment_intent.succeeded':
    case 'payment_intent.payment_failed':
    case 'payment_intent.canceled': {
      const piId = obj.id as string;
      const { data: payment } = await admin
        .from('payments')
        .select('*')
        .eq('provider_payment_id', piId)
        .maybeSingle();
      if (!payment) return;
      const incoming =
        event.type === 'payment_intent.succeeded'
          ? 'succeeded'
          : event.type === 'payment_intent.canceled'
            ? 'canceled'
            : 'failed';
      const next = applyPaymentStatus(payment.status, incoming);
      if (next === payment.status) return;
      await admin
        .from('payments')
        .update({
          status: next,
          succeeded_at: next === 'succeeded' ? new Date().toISOString() : payment.succeeded_at,
          failure_code: incoming === 'failed' ? String(obj.last_payment_error ?? 'failed') : null,
        })
        .eq('id', payment.id);
      if (next === 'succeeded' && payment.payment_request_id) {
        await admin
          .from('payment_requests')
          .update({ status: 'paid' })
          .eq('id', payment.payment_request_id);
      }
      return;
    }
    case 'charge.refunded': {
      const pi =
        typeof obj.payment_intent === 'string'
          ? obj.payment_intent
          : (obj.payment_intent as { id?: string } | null)?.id;
      if (!pi) return;
      const { data: payment } = await admin
        .from('payments')
        .select('*')
        .eq('provider_payment_id', pi)
        .maybeSingle();
      if (!payment) return;
      const refunded = Number(obj.amount_refunded ?? 0);
      const fully = refunded >= payment.amount_minor;
      const next = applyPaymentStatus(payment.status, fully ? 'refunded' : 'partially_refunded');
      await admin
        .from('payments')
        .update({ status: next, refunded_minor: refunded })
        .eq('id', payment.id);
      return;
    }
    case 'charge.dispute.created':
    case 'charge.dispute.closed': {
      const pi =
        typeof obj.payment_intent === 'string'
          ? obj.payment_intent
          : (obj.payment_intent as { id?: string } | null)?.id;
      const { data: payment } = pi
        ? await admin.from('payments').select('*').eq('provider_payment_id', pi).maybeSingle()
        : { data: null };
      await admin.from('disputes').upsert(
        {
          merchant_id: payment?.merchant_id,
          payment_id: payment?.id ?? null,
          provider_dispute_id: obj.id as string,
          amount_minor: Number(obj.amount ?? 0),
          currency: String(obj.currency ?? 'aud').toUpperCase(),
          status: String(obj.status ?? 'needs_response'),
          reason: obj.reason ? String(obj.reason) : null,
        },
        { onConflict: 'provider_dispute_id' },
      );
      if (payment && event.type === 'charge.dispute.created') {
        const next = applyPaymentStatus(payment.status, 'disputed');
        if (next !== payment.status) {
          await admin.from('payments').update({ status: next }).eq('id', payment.id);
        }
      }
      return;
    }
    case 'payout.paid':
    case 'payout.failed':
    case 'payout.created': {
      if (!accountId) return;
      const { data: pa } = await admin
        .from('provider_accounts')
        .select('merchant_id')
        .eq('provider_account_id', accountId)
        .maybeSingle();
      if (!pa) return;
      await admin.from('payouts').upsert(
        {
          merchant_id: pa.merchant_id,
          provider: 'stripe_connect_au',
          provider_payout_id: obj.id as string,
          amount_minor: Number(obj.amount ?? 0),
          currency: String(obj.currency ?? 'aud').toUpperCase(),
          status: String(obj.status ?? 'pending'),
          arrival_date: obj.arrival_date
            ? new Date(Number(obj.arrival_date) * 1000).toISOString().slice(0, 10)
            : null,
          failure_reason: obj.failure_message ? String(obj.failure_message) : null,
        },
        { onConflict: 'provider,provider_payout_id' },
      );
      return;
    }
    case 'checkout.session.completed':
    case 'checkout.session.expired':
    case 'application_fee.created':
    case 'application_fee.refunded':
    case 'account.application.deauthorized':
      return;
    default:
      throw new Error('ignored');
  }
}
