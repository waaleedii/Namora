import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { requireMember } from '../_shared/auth.ts';
import { writeAudit } from '../_shared/audit.ts';
import { loadProviderConfig } from '../_shared/provider.ts';
import Stripe from 'https://esm.sh/stripe@17.4.0?target=deno';

serveFunction('payment-link-cancel', async (req, requestId) => {
  if (req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'POST only', requestId);
  }
  const body = (await req.json()) as { paymentRequestId: string; merchantId?: string };
  const ctx = await requireMember(req, body.merchantId);

  const { data: pr } = await ctx.admin
    .from('payment_requests')
    .select('*')
    .eq('id', body.paymentRequestId)
    .eq('merchant_id', ctx.merchantId)
    .maybeSingle();

  if (!pr) {
    return errorResponse(req, 404, 'not_found', 'Payment request not found', requestId);
  }
  if (pr.status === 'paid') {
    return errorResponse(req, 409, 'already_paid', 'Cannot cancel a paid request', requestId);
  }

  const cfg = loadProviderConfig();
  if (pr.provider_ref?.startsWith('plink_') && cfg.stripeSecretKey) {
    const { data: providerAccount } = await ctx.admin
      .from('provider_accounts')
      .select('provider_account_id')
      .eq('merchant_id', ctx.merchantId)
      .single();
    if (providerAccount) {
      const stripe = new Stripe(cfg.stripeSecretKey, {
        apiVersion: cfg.stripeApiVersion as Stripe.LatestApiVersion,
        httpClient: Stripe.createFetchHttpClient(),
      });
      try {
        await stripe.paymentLinks.update(
          pr.provider_ref,
          { active: false },
          { stripeAccount: providerAccount.provider_account_id },
        );
      } catch {
        // Best-effort deactivate
      }
    }
  }

  await ctx.admin.from('payment_requests').update({ status: 'cancelled' }).eq('id', pr.id);

  await writeAudit(ctx.admin, {
    actorUserId: ctx.userId,
    actorRole: ctx.role,
    merchantId: ctx.merchantId,
    action: 'payment_link_cancelled',
    entityType: 'payment_request',
    entityId: pr.id,
    requestId,
  });

  return jsonResponse({ ok: true }, 200, req);
});
