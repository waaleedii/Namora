import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { requireMember } from '../_shared/auth.ts';
import { writeAudit } from '../_shared/audit.ts';
import { checkRateLimit } from '../_shared/rate-limit.ts';
import { loadProviderConfig, assertTestModeOrApproved } from '../_shared/provider.ts';
import Stripe from 'https://esm.sh/stripe@17.4.0?target=deno';

function calculateFee(amountMinor: number, bps: number, fixed: number): number {
  const fee = Math.round((amountMinor * bps) / 10_000) + fixed;
  return Math.min(fee, Math.max(0, amountMinor - 1));
}

function publicToken(): string {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

serveFunction('payment-link-create', async (req, requestId) => {
  if (req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'POST only', requestId);
  }

  const body = (await req.json()) as {
    merchantId?: string;
    amountMinor: number;
    currency?: 'AUD' | 'PKR';
    description?: string;
    reference?: string;
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
    singleUse?: boolean;
    expiresInMinutes?: number;
  };

  const ctx = await requireMember(req, body.merchantId);
  const rl = await checkRateLimit(ctx.admin, `link-create:merchant:${ctx.merchantId}`, 30);
  if (!rl.allowed) {
    return errorResponse(req, 429, 'rate_limited', 'Too many requests', requestId, {
      'Retry-After': String(rl.retryAfterSec),
    });
  }

  const { data: merchant } = await ctx.admin
    .from('merchants')
    .select('*')
    .eq('id', ctx.merchantId)
    .single();

  if (!merchant?.charges_enabled || merchant.suspended_by_admin || merchant.status !== 'active') {
    return errorResponse(
      req,
      403,
      'charges_disabled',
      'Finish business verification before taking payments.',
      requestId,
    );
  }

  const amountMinor = body.amountMinor;
  const min = Number(Deno.env.get('MIN_PAYMENT_MINOR') ?? 100);
  const max = Number(merchant.max_link_amount_minor ?? 500_000);
  if (!Number.isInteger(amountMinor) || amountMinor < min || amountMinor > max) {
    return errorResponse(req, 400, 'invalid_amount', 'Amount is out of allowed range.', requestId);
  }

  const currency = body.currency ?? merchant.default_currency ?? 'AUD';
  if (currency === 'PKR' && merchant.country === 'AU') {
    return errorResponse(
      req,
      400,
      'currency_disabled',
      'PKR is not enabled for this merchant.',
      requestId,
    );
  }

  const token = publicToken();
  const expiresInMinutes = body.expiresInMinutes ?? 60 * 24;
  const expiresAt = new Date(Date.now() + expiresInMinutes * 60_000).toISOString();
  const appUrl = Deno.env.get('NEXT_PUBLIC_APP_URL') ?? 'https://app.example.com';
  const shareUrl = `${appUrl}/pay/${token}`;
  const fee = calculateFee(
    amountMinor,
    merchant.application_fee_bps ?? 0,
    merchant.application_fee_fixed_minor ?? 0,
  );

  const cfg = loadProviderConfig();
  assertTestModeOrApproved(cfg.stripeSecretKey);

  const { data: providerAccount } = await ctx.admin
    .from('provider_accounts')
    .select('*')
    .eq('merchant_id', ctx.merchantId)
    .single();

  let providerRef: string | null = null;
  let providerUrl: string | null = shareUrl;

  const payMode = Deno.env.get('PAY_PAGE_MODE') ?? 'embedded';
  if (
    payMode === 'hosted' &&
    cfg.stripeSecretKey &&
    !cfg.stripeSecretKey.includes('replace-me') &&
    providerAccount
  ) {
    const stripe = new Stripe(cfg.stripeSecretKey, {
      apiVersion: cfg.stripeApiVersion as Stripe.LatestApiVersion,
      httpClient: Stripe.createFetchHttpClient(),
    });
    const session = await stripe.checkout.sessions.create(
      {
        mode: 'payment',
        success_url: `${shareUrl}?paid=1`,
        cancel_url: shareUrl,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: currency.toLowerCase(),
              unit_amount: amountMinor,
              product_data: { name: body.description?.trim() || 'Payment' },
            },
          },
        ],
        payment_intent_data: {
          application_fee_amount: fee,
          metadata: { public_token: token, merchant_id: ctx.merchantId },
        },
        metadata: { public_token: token, merchant_id: ctx.merchantId },
        expires_at: Math.floor(Date.now() / 1000) + Math.min(expiresInMinutes * 60, 86400),
      },
      { stripeAccount: providerAccount.provider_account_id },
    );
    providerRef = session.id;
    providerUrl = session.url ?? shareUrl;
  }

  const { data: row, error } = await ctx.admin
    .from('payment_requests')
    .insert({
      merchant_id: ctx.merchantId,
      created_by: ctx.userId,
      public_token: token,
      amount_minor: amountMinor,
      currency,
      description: body.description ?? null,
      reference: body.reference ?? null,
      customer_name: body.customerName ?? null,
      customer_phone: body.customerPhone ?? null,
      customer_email: body.customerEmail ?? null,
      single_use: body.singleUse ?? true,
      status: 'pending',
      provider_ref: providerRef,
      provider_url: providerUrl,
      expires_at: expiresAt,
    })
    .select('*')
    .single();

  if (error || !row) {
    return errorResponse(req, 500, 'db_error', 'Could not create payment request', requestId);
  }

  await writeAudit(ctx.admin, {
    actorUserId: ctx.userId,
    actorRole: ctx.role,
    merchantId: ctx.merchantId,
    action: 'payment_link_created',
    entityType: 'payment_request',
    entityId: row.id,
    requestId,
    summary: { amountMinor, currency },
  });

  return jsonResponse(
    {
      id: row.id,
      token,
      url: shareUrl,
      providerUrl,
      expiresAt,
      qrPayload: shareUrl,
      amountMinor,
      currency,
      applicationFeeMinor: fee,
    },
    200,
    req,
  );
});
