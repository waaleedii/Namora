import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { requireOwner } from '../_shared/auth.ts';
import { writeAudit } from '../_shared/audit.ts';
import { checkRateLimit } from '../_shared/rate-limit.ts';
import { loadProviderConfig, assertTestModeOrApproved } from '../_shared/provider.ts';
import Stripe from 'https://esm.sh/stripe@17.4.0?target=deno';

serveFunction('merchant-onboard', async (req, requestId) => {
  if (req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'POST only', requestId);
  }

  const body = (await req.json().catch(() => ({}))) as {
    merchantId?: string;
    returnUrl?: string;
    refreshUrl?: string;
  };

  const ctx = await requireOwner(req, body.merchantId);
  const rl = await checkRateLimit(ctx.admin, `onboard:merchant:${ctx.merchantId}`, 5);
  if (!rl.allowed) {
    return errorResponse(req, 429, 'rate_limited', 'Too many requests', requestId, {
      'Retry-After': String(rl.retryAfterSec),
    });
  }

  const { data: merchant } = await ctx.admin
    .from('merchants')
    .select('id, business_name, country, provider, status')
    .eq('id', ctx.merchantId)
    .single();

  if (!merchant) {
    return errorResponse(req, 404, 'not_found', 'Merchant not found', requestId);
  }
  if (merchant.country !== 'AU') {
    return errorResponse(
      req,
      400,
      'unsupported_country',
      'Only Australian merchants are enabled right now.',
      requestId,
    );
  }

  const cfg = loadProviderConfig();
  assertTestModeOrApproved(cfg.stripeSecretKey);
  if (!cfg.stripeSecretKey || cfg.stripeSecretKey.includes('replace-me')) {
    return errorResponse(
      req,
      503,
      'provider_not_configured',
      'Payment partner is not configured (test keys needed).',
      requestId,
    );
  }

  const stripe = new Stripe(cfg.stripeSecretKey, {
    apiVersion: cfg.stripeApiVersion as Stripe.LatestApiVersion,
    httpClient: Stripe.createFetchHttpClient(),
  });

  let { data: providerAccount } = await ctx.admin
    .from('provider_accounts')
    .select('*')
    .eq('merchant_id', ctx.merchantId)
    .eq('provider', 'stripe_connect_au')
    .maybeSingle();

  if (!providerAccount) {
    let account: Stripe.Account;
    try {
      account = await stripe.accounts.create({
        country: 'AU',
        email: ctx.email,
        business_type: 'company',
        company: { name: merchant.business_name },
        controller: {
          fees: { payer: 'application' },
          losses: { payments: 'application' },
          stripe_dashboard: { type: 'full' },
          requirement_collection: 'stripe',
        },
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        metadata: { merchant_id: ctx.merchantId },
      } as Stripe.AccountCreateParams);
    } catch {
      account = await stripe.accounts.create({
        type: 'standard',
        country: 'AU',
        email: ctx.email,
        company: { name: merchant.business_name },
        metadata: { merchant_id: ctx.merchantId },
      });
    }

    const { data: inserted, error } = await ctx.admin
      .from('provider_accounts')
      .insert({
        merchant_id: ctx.merchantId,
        provider: 'stripe_connect_au',
        provider_account_id: account.id,
      })
      .select('*')
      .single();
    if (error || !inserted) {
      return errorResponse(req, 500, 'db_error', 'Could not store provider account', requestId);
    }
    providerAccount = inserted;
    await ctx.admin.from('merchants').update({ status: 'in_progress' }).eq('id', ctx.merchantId);
  }

  const returnUrl =
    body.returnUrl ?? `${Deno.env.get('NEXT_PUBLIC_APP_URL')}/dashboard/onboarding/return`;
  const refreshUrl =
    body.refreshUrl ?? `${Deno.env.get('NEXT_PUBLIC_APP_URL')}/dashboard/onboarding/refresh`;

  const link = await stripe.accountLinks.create({
    account: providerAccount.provider_account_id,
    return_url: returnUrl,
    refresh_url: refreshUrl,
    type: 'account_onboarding',
  });

  await writeAudit(ctx.admin, {
    actorUserId: ctx.userId,
    actorRole: ctx.role,
    merchantId: ctx.merchantId,
    action: 'onboarding_link_created',
    entityType: 'provider_account',
    entityId: providerAccount.id,
    requestId,
    summary: { providerAccountId: providerAccount.provider_account_id },
  });

  return jsonResponse(
    {
      url: link.url,
      expiresAt: new Date(link.expires_at * 1000).toISOString(),
      providerAccountId: providerAccount.provider_account_id,
    },
    200,
    req,
  );
});
