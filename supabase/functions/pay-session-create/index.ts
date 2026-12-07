import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { serviceClient } from '../_shared/supabase.ts';
import { checkRateLimit } from '../_shared/rate-limit.ts';
import { loadProviderConfig, assertTestModeOrApproved } from '../_shared/provider.ts';
import Stripe from 'https://esm.sh/stripe@17.4.0?target=deno';

serveFunction('pay-session-create', async (req, requestId) => {
  if (req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'POST only', requestId);
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const admin = serviceClient();
  const rl = await checkRateLimit(admin, `pay-session:ip:${ip}`, 20);
  if (!rl.allowed) {
    return errorResponse(req, 429, 'rate_limited', 'Too many requests', requestId, {
      'Retry-After': String(rl.retryAfterSec),
    });
  }

  const body = (await req.json()) as { token?: string };
  if (!body.token) {
    return errorResponse(req, 400, 'missing_token', 'Payment token is required', requestId);
  }

  const { data: pr } = await admin
    .from('payment_requests')
    .select('*, merchants!inner(*)')
    .eq('public_token', body.token)
    .maybeSingle();

  if (!pr) {
    return errorResponse(req, 404, 'not_found', 'Payment request not found', requestId);
  }

  const merchant = pr.merchants as {
    id: string;
    business_name: string;
    status: string;
    charges_enabled: boolean;
    suspended_by_admin: boolean;
    application_fee_bps: number;
    application_fee_fixed_minor: number;
    deleted_at: string | null;
  };

  if (merchant.deleted_at || merchant.suspended_by_admin || !merchant.charges_enabled) {
    return errorResponse(
      req,
      403,
      'merchant_inactive',
      'This merchant cannot accept payments.',
      requestId,
    );
  }
  if (pr.status === 'paid') {
    return errorResponse(req, 409, 'already_paid', 'This payment is already complete.', requestId);
  }
  if (
    pr.status === 'cancelled' ||
    pr.status === 'expired' ||
    new Date(pr.expires_at) < new Date()
  ) {
    return errorResponse(
      req,
      410,
      'expired',
      'This payment link has expired or been cancelled.',
      requestId,
    );
  }

  const { data: providerAccount } = await admin
    .from('provider_accounts')
    .select('*')
    .eq('merchant_id', merchant.id)
    .single();

  if (!providerAccount) {
    return errorResponse(
      req,
      503,
      'provider_missing',
      'Merchant payment account missing',
      requestId,
    );
  }

  const cfg = loadProviderConfig();
  assertTestModeOrApproved(cfg.stripeSecretKey);
  if (!cfg.stripeSecretKey || cfg.stripeSecretKey.includes('replace-me')) {
    return errorResponse(req, 503, 'provider_not_configured', 'Payments not configured', requestId);
  }

  // Reuse open PaymentIntent if present for this request.
  const { data: existing } = await admin
    .from('payments')
    .select('*')
    .eq('payment_request_id', pr.id)
    .in('status', ['requires_payment', 'processing'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const stripe = new Stripe(cfg.stripeSecretKey, {
    apiVersion: cfg.stripeApiVersion as Stripe.LatestApiVersion,
    httpClient: Stripe.createFetchHttpClient(),
  });

  const fee =
    Math.round((pr.amount_minor * (merchant.application_fee_bps ?? 0)) / 10_000) +
    (merchant.application_fee_fixed_minor ?? 0);

  let providerPaymentId: string;
  let clientSecret: string;

  if (existing) {
    const pi = await stripe.paymentIntents.retrieve(existing.provider_payment_id, {
      stripeAccount: providerAccount.provider_account_id,
    });
    if (pi.client_secret && pi.status !== 'succeeded' && pi.status !== 'canceled') {
      providerPaymentId = pi.id;
      clientSecret = pi.client_secret;
    } else {
      const created = await stripe.paymentIntents.create(
        {
          amount: pr.amount_minor,
          currency: pr.currency.toLowerCase(),
          automatic_payment_methods: { enabled: true },
          application_fee_amount: Math.min(fee, Math.max(0, pr.amount_minor - 1)),
          metadata: {
            public_token: pr.public_token,
            merchant_id: merchant.id,
            payment_request_id: pr.id,
          },
          description: pr.description ?? undefined,
        },
        { stripeAccount: providerAccount.provider_account_id },
      );
      providerPaymentId = created.id;
      clientSecret = created.client_secret!;
      await admin.from('payments').insert({
        merchant_id: merchant.id,
        payment_request_id: pr.id,
        channel: 'pay_page',
        provider: 'stripe_connect_au',
        provider_payment_id: providerPaymentId,
        amount_minor: pr.amount_minor,
        currency: pr.currency,
        application_fee_minor: Math.min(fee, Math.max(0, pr.amount_minor - 1)),
        status: 'requires_payment',
        description: pr.description,
        customer_email: pr.customer_email,
        reference: pr.reference,
      });
    }
  } else {
    const created = await stripe.paymentIntents.create(
      {
        amount: pr.amount_minor,
        currency: pr.currency.toLowerCase(),
        automatic_payment_methods: { enabled: true },
        application_fee_amount: Math.min(fee, Math.max(0, pr.amount_minor - 1)),
        metadata: {
          public_token: pr.public_token,
          merchant_id: merchant.id,
          payment_request_id: pr.id,
        },
        description: pr.description ?? undefined,
      },
      { stripeAccount: providerAccount.provider_account_id },
    );
    providerPaymentId = created.id;
    clientSecret = created.client_secret!;
    await admin.from('payments').insert({
      merchant_id: merchant.id,
      payment_request_id: pr.id,
      channel: 'pay_page',
      provider: 'stripe_connect_au',
      provider_payment_id: providerPaymentId,
      amount_minor: pr.amount_minor,
      currency: pr.currency,
      application_fee_minor: Math.min(fee, Math.max(0, pr.amount_minor - 1)),
      status: 'requires_payment',
      description: pr.description,
      customer_email: pr.customer_email,
      reference: pr.reference,
    });
  }

  return jsonResponse(
    {
      clientSecret,
      publishableKey:
        Deno.env.get('STRIPE_PUBLISHABLE_KEY') ??
        Deno.env.get('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY'),
      connectedAccountId: providerAccount.provider_account_id,
      amountMinor: pr.amount_minor,
      currency: pr.currency,
      businessName: merchant.business_name,
      providerPaymentId,
    },
    200,
    req,
  );
});
