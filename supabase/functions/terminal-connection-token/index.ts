import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { requireMember } from '../_shared/auth.ts';
import { loadProviderConfig, assertTestModeOrApproved } from '../_shared/provider.ts';
import Stripe from 'https://esm.sh/stripe@17.4.0?target=deno';

serveFunction('terminal-connection-token', async (req, requestId) => {
  if (req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'POST only', requestId);
  }
  const body = (await req.json().catch(() => ({}))) as { merchantId?: string };
  const ctx = await requireMember(req, body.merchantId);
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

  const stripe = new Stripe(cfg.stripeSecretKey, {
    apiVersion: cfg.stripeApiVersion as Stripe.LatestApiVersion,
    httpClient: Stripe.createFetchHttpClient(),
  });
  const token = await stripe.terminal.connectionTokens.create(
    {},
    { stripeAccount: providerAccount.provider_account_id },
  );
  return jsonResponse({ secret: token.secret }, 200, req);
});
