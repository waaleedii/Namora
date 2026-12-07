import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { requireMember } from '../_shared/auth.ts';
import { writeAudit } from '../_shared/audit.ts';
import { checkRateLimit } from '../_shared/rate-limit.ts';
import { loadProviderConfig, assertTestModeOrApproved } from '../_shared/provider.ts';
import Stripe from 'https://esm.sh/stripe@17.4.0?target=deno';

serveFunction('payment-refund', async (req, requestId) => {
  if (req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'POST only', requestId);
  }
  const body = (await req.json()) as {
    merchantId?: string;
    paymentId: string;
    amountMinor?: number;
    reason?: string;
    idempotencyKey: string;
  };
  if (!body.idempotencyKey) {
    return errorResponse(req, 400, 'missing_idempotency_key', 'idempotencyKey required', requestId);
  }

  const ctx = await requireMember(req, body.merchantId);
  const rl = await checkRateLimit(ctx.admin, `refund:merchant:${ctx.merchantId}`, 10);
  if (!rl.allowed) {
    return errorResponse(req, 429, 'rate_limited', 'Too many requests', requestId, {
      'Retry-After': String(rl.retryAfterSec),
    });
  }

  const { data: payment } = await ctx.admin
    .from('payments')
    .select('*')
    .eq('id', body.paymentId)
    .eq('merchant_id', ctx.merchantId)
    .maybeSingle();
  if (!payment) {
    return errorResponse(req, 404, 'not_found', 'Payment not found', requestId);
  }
  if (!['succeeded', 'partially_refunded'].includes(payment.status)) {
    return errorResponse(req, 409, 'invalid_status', 'Payment cannot be refunded', requestId);
  }

  const remaining = payment.amount_minor - payment.refunded_minor;
  const amount = body.amountMinor ?? remaining;
  if (amount <= 0 || amount > remaining) {
    return errorResponse(req, 400, 'invalid_amount', 'Refund amount is invalid', requestId);
  }

  if (ctx.role === 'staff') {
    const { data: merchant } = await ctx.admin
      .from('merchants')
      .select('staff_refund_limit_minor')
      .eq('id', ctx.merchantId)
      .single();
    const limit = merchant?.staff_refund_limit_minor ?? 0;
    if (limit <= 0 || amount > limit) {
      return errorResponse(req, 403, 'refund_limit', 'Staff refund limit exceeded', requestId);
    }
  }

  const { data: existing } = await ctx.admin
    .from('refunds')
    .select('*')
    .eq('idempotency_key', body.idempotencyKey)
    .maybeSingle();
  if (existing) {
    return jsonResponse(
      { providerRefundId: existing.provider_refund_id, status: existing.status, id: existing.id },
      200,
      req,
    );
  }

  const cfg = loadProviderConfig();
  assertTestModeOrApproved(cfg.stripeSecretKey);
  const { data: providerAccount } = await ctx.admin
    .from('provider_accounts')
    .select('provider_account_id')
    .eq('merchant_id', ctx.merchantId)
    .single();
  if (!providerAccount || !cfg.stripeSecretKey) {
    return errorResponse(req, 503, 'provider_not_configured', 'Refunds not configured', requestId);
  }

  const stripe = new Stripe(cfg.stripeSecretKey, {
    apiVersion: cfg.stripeApiVersion as Stripe.LatestApiVersion,
    httpClient: Stripe.createFetchHttpClient(),
  });

  const refund = await stripe.refunds.create(
    {
      payment_intent: payment.provider_payment_id,
      amount,
      reason: 'requested_by_customer',
      refund_application_fee: true,
    },
    {
      stripeAccount: providerAccount.provider_account_id,
      idempotencyKey: body.idempotencyKey,
    },
  );

  const { data: row } = await ctx.admin
    .from('refunds')
    .insert({
      merchant_id: ctx.merchantId,
      payment_id: payment.id,
      provider_refund_id: refund.id,
      amount_minor: amount,
      currency: payment.currency,
      reason: body.reason ?? null,
      status: refund.status === 'succeeded' ? 'succeeded' : 'pending',
      idempotency_key: body.idempotencyKey,
      created_by: ctx.userId,
    })
    .select('*')
    .single();

  await writeAudit(ctx.admin, {
    actorUserId: ctx.userId,
    actorRole: ctx.role,
    merchantId: ctx.merchantId,
    action: 'refund_issued',
    entityType: 'refund',
    entityId: row?.id,
    requestId,
    summary: { amountMinor: amount, paymentId: payment.id },
  });

  return jsonResponse(
    { id: row?.id, providerRefundId: refund.id, status: refund.status },
    200,
    req,
  );
});
