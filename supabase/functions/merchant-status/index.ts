import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { requireMember } from '../_shared/auth.ts';
import { loadProviderConfig, assertTestModeOrApproved } from '../_shared/provider.ts';
import Stripe from 'https://esm.sh/stripe@17.4.0?target=deno';

serveFunction('merchant-status', async (req, requestId) => {
  if (req.method !== 'POST' && req.method !== 'GET') {
    return errorResponse(req, 405, 'method_not_allowed', 'GET or POST', requestId);
  }

  const body =
    req.method === 'POST'
      ? ((await req.json().catch(() => ({}))) as { merchantId?: string })
      : { merchantId: new URL(req.url).searchParams.get('merchantId') ?? undefined };

  const ctx = await requireMember(req, body.merchantId ?? undefined);
  const cfg = loadProviderConfig();
  assertTestModeOrApproved(cfg.stripeSecretKey);

  const { data: providerAccount } = await ctx.admin
    .from('provider_accounts')
    .select('*')
    .eq('merchant_id', ctx.merchantId)
    .eq('provider', 'stripe_connect_au')
    .maybeSingle();

  if (!providerAccount) {
    return jsonResponse(
      {
        status: 'not_started',
        chargesEnabled: false,
        payoutsEnabled: false,
        requirementsDue: [],
      },
      200,
      req,
    );
  }

  if (!cfg.stripeSecretKey || cfg.stripeSecretKey.includes('replace-me')) {
    return jsonResponse(
      {
        status: 'in_progress',
        chargesEnabled: false,
        payoutsEnabled: false,
        requirementsDue: ['provider_not_configured'],
        providerAccountId: providerAccount.provider_account_id,
      },
      200,
      req,
    );
  }

  const stripe = new Stripe(cfg.stripeSecretKey, {
    apiVersion: cfg.stripeApiVersion as Stripe.LatestApiVersion,
    httpClient: Stripe.createFetchHttpClient(),
  });

  const account = await stripe.accounts.retrieve(providerAccount.provider_account_id);
  const due = account.requirements?.currently_due ?? [];
  const chargesEnabled = Boolean(account.charges_enabled);
  const payoutsEnabled = Boolean(account.payouts_enabled);
  let status: string = 'in_progress';
  if (chargesEnabled && payoutsEnabled) status = 'active';
  else if (account.requirements?.disabled_reason) status = 'disabled';
  else if (due.length > 0) status = 'restricted';
  else if (!account.details_submitted) status = 'not_started';

  await ctx.admin
    .from('provider_accounts')
    .update({
      requirements_due: due,
      disabled_reason: account.requirements?.disabled_reason ?? null,
      details_submitted: Boolean(account.details_submitted),
      last_synced_at: new Date().toISOString(),
    })
    .eq('id', providerAccount.id);

  await ctx.admin
    .from('merchants')
    .update({
      status,
      charges_enabled: chargesEnabled,
      payouts_enabled: payoutsEnabled,
    })
    .eq('id', ctx.merchantId);

  // Register wallet domain for connected account when active (idempotent).
  if (chargesEnabled && !providerAccount.wallet_domain_registered) {
    const domain = Deno.env.get('APP_DOMAIN');
    if (domain && domain !== 'app.example.com') {
      try {
        await stripe.paymentMethodDomains.create(
          { domain_name: domain },
          { stripeAccount: providerAccount.provider_account_id },
        );
        await ctx.admin
          .from('provider_accounts')
          .update({ wallet_domain_registered: true })
          .eq('id', providerAccount.id);
      } catch {
        // Domain may already exist or need human Apple Pay file — non-fatal.
      }
    }
  }

  return jsonResponse(
    {
      status,
      chargesEnabled,
      payoutsEnabled,
      detailsSubmitted: Boolean(account.details_submitted),
      requirementsDue: due,
      disabledReason: account.requirements?.disabled_reason ?? null,
      providerAccountId: providerAccount.provider_account_id,
    },
    200,
    req,
  );
});
