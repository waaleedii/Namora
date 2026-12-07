import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { requireMember } from '../_shared/auth.ts';
import { loadProviderConfig, assertTestModeOrApproved } from '../_shared/provider.ts';
import Stripe from 'https://esm.sh/stripe@17.4.0?target=deno';

serveFunction('payouts-list', async (req, requestId) => {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'GET or POST', requestId);
  }
  const body =
    req.method === 'POST'
      ? ((await req.json().catch(() => ({}))) as { merchantId?: string; limit?: number })
      : {
          merchantId: new URL(req.url).searchParams.get('merchantId') ?? undefined,
          limit: Number(new URL(req.url).searchParams.get('limit') ?? 20),
        };

  const ctx = await requireMember(req, body.merchantId);
  const cfg = loadProviderConfig();
  assertTestModeOrApproved(cfg.stripeSecretKey);

  const { data: providerAccount } = await ctx.admin
    .from('provider_accounts')
    .select('provider_account_id')
    .eq('merchant_id', ctx.merchantId)
    .single();

  let balance = { availableMinor: 0, pendingMinor: 0, currency: 'AUD' };
  const payouts: unknown[] = [];

  if (providerAccount && cfg.stripeSecretKey && !cfg.stripeSecretKey.includes('replace-me')) {
    const stripe = new Stripe(cfg.stripeSecretKey, {
      apiVersion: cfg.stripeApiVersion as Stripe.LatestApiVersion,
      httpClient: Stripe.createFetchHttpClient(),
    });
    const bal = await stripe.balance.retrieve(
      {},
      { stripeAccount: providerAccount.provider_account_id },
    );
    balance = {
      availableMinor: bal.available[0]?.amount ?? 0,
      pendingMinor: bal.pending[0]?.amount ?? 0,
      currency: (bal.available[0]?.currency ?? 'aud').toUpperCase(),
    };
    const list = await stripe.payouts.list(
      { limit: body.limit ?? 20 },
      { stripeAccount: providerAccount.provider_account_id },
    );
    for (const p of list.data) {
      const row = {
        merchant_id: ctx.merchantId,
        provider: 'stripe_connect_au',
        provider_payout_id: p.id,
        amount_minor: p.amount,
        currency: p.currency.toUpperCase(),
        status: p.status,
        arrival_date: p.arrival_date
          ? new Date(p.arrival_date * 1000).toISOString().slice(0, 10)
          : null,
        failure_reason: p.failure_message ?? null,
      };
      await ctx.admin.from('payouts').upsert(row, { onConflict: 'provider,provider_payout_id' });
      payouts.push(row);
    }
  } else {
    const { data } = await ctx.admin
      .from('payouts')
      .select('*')
      .eq('merchant_id', ctx.merchantId)
      .order('created_at', { ascending: false })
      .limit(body.limit ?? 20);
    payouts.push(...(data ?? []));
  }

  return jsonResponse(
    {
      payouts,
      balance,
      note: 'Balances are held by our payment partner and paid to your bank on their schedule. This app cannot withdraw funds.',
    },
    200,
    req,
  );
});
