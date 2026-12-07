import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { requireMember } from '../_shared/auth.ts';
import { writeAudit } from '../_shared/audit.ts';
import { loadProviderConfig, assertTestModeOrApproved } from '../_shared/provider.ts';
import Stripe from 'https://esm.sh/stripe@17.4.0?target=deno';

serveFunction('terminal-payment-intent', async (req, requestId) => {
  if (req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'POST only', requestId);
  }
  const body = (await req.json()) as {
    merchantId?: string;
    amountMinor: number;
    currency?: 'AUD' | 'PKR';
    locationId: string;
    description?: string;
  };
  const ctx = await requireMember(req, body.merchantId);

  const { data: merchant } = await ctx.admin
    .from('merchants')
    .select('*')
    .eq('id', ctx.merchantId)
    .single();
  if (!merchant?.charges_enabled || merchant.suspended_by_admin) {
    return errorResponse(
      req,
      403,
      'charges_disabled',
      'Merchant cannot take payments yet',
      requestId,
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
    return errorResponse(req, 503, 'provider_not_configured', 'Terminal not configured', requestId);
  }

  const fee =
    Math.round((body.amountMinor * (merchant.application_fee_bps ?? 0)) / 10_000) +
    (merchant.application_fee_fixed_minor ?? 0);
  const applicationFeeMinor = Math.min(fee, Math.max(0, body.amountMinor - 1));
  const currency = body.currency ?? merchant.default_currency ?? 'AUD';

  const stripe = new Stripe(cfg.stripeSecretKey, {
    apiVersion: cfg.stripeApiVersion as Stripe.LatestApiVersion,
    httpClient: Stripe.createFetchHttpClient(),
  });

  const pi = await stripe.paymentIntents.create(
    {
      amount: body.amountMinor,
      currency: currency.toLowerCase(),
      allowed_payment_method_types: ['card_present'],
      capture_method: 'automatic',
      application_fee_amount: applicationFeeMinor,
      description: body.description,
      metadata: {
        merchant_id: ctx.merchantId,
        terminal_location_id: body.locationId,
        channel: 'tap_to_pay',
      },
    } as Stripe.PaymentIntentCreateParams,
    { stripeAccount: providerAccount.provider_account_id },
  );

  const { data: payment } = await ctx.admin
    .from('payments')
    .insert({
      merchant_id: ctx.merchantId,
      channel: 'tap_to_pay',
      provider: 'stripe_connect_au',
      provider_payment_id: pi.id,
      amount_minor: body.amountMinor,
      currency,
      application_fee_minor: applicationFeeMinor,
      status: 'requires_payment',
      description: body.description ?? null,
      created_by: ctx.userId,
    })
    .select('*')
    .single();

  await writeAudit(ctx.admin, {
    actorUserId: ctx.userId,
    actorRole: ctx.role,
    merchantId: ctx.merchantId,
    action: 'terminal_payment_intent_created',
    entityType: 'payment',
    entityId: payment?.id,
    requestId,
    summary: { amountMinor: body.amountMinor, currency },
  });

  return jsonResponse(
    {
      providerPaymentId: pi.id,
      clientSecret: pi.client_secret,
      paymentId: payment?.id,
    },
    200,
    req,
  );
});
