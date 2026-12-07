import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { requireMember } from '../_shared/auth.ts';
import { loadProviderConfig, assertTestModeOrApproved } from '../_shared/provider.ts';
import Stripe from 'https://esm.sh/stripe@17.4.0?target=deno';

serveFunction('terminal-location', async (req, requestId) => {
  if (req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'POST only', requestId);
  }
  const body = (await req.json()) as {
    merchantId?: string;
    displayName: string;
    address: {
      line1: string;
      line2?: string;
      city: string;
      state?: string;
      postalCode: string;
      country: 'AU' | 'PK';
    };
  };
  const ctx = await requireMember(req, body.merchantId);
  const cfg = loadProviderConfig();
  assertTestModeOrApproved(cfg.stripeSecretKey);

  const { data: existing } = await ctx.admin
    .from('terminal_locations')
    .select('*')
    .eq('merchant_id', ctx.merchantId)
    .limit(1)
    .maybeSingle();
  if (existing) {
    return jsonResponse({ locationId: existing.provider_location_id, id: existing.id }, 200, req);
  }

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
  const location = await stripe.terminal.locations.create(
    {
      display_name: body.displayName,
      address: {
        line1: body.address.line1,
        line2: body.address.line2,
        city: body.address.city,
        state: body.address.state,
        postal_code: body.address.postalCode,
        country: body.address.country,
      },
    },
    { stripeAccount: providerAccount.provider_account_id },
  );

  const { data: row } = await ctx.admin
    .from('terminal_locations')
    .insert({
      merchant_id: ctx.merchantId,
      provider_location_id: location.id,
      display_name: body.displayName,
      address: body.address,
    })
    .select('*')
    .single();

  return jsonResponse({ locationId: location.id, id: row?.id }, 200, req);
});
