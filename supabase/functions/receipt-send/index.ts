import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { requireMember } from '../_shared/auth.ts';
import { writeAudit } from '../_shared/audit.ts';
import { log } from '../_shared/logger.ts';

serveFunction('receipt-send', async (req, requestId) => {
  if (req.method !== 'POST') {
    return errorResponse(req, 405, 'method_not_allowed', 'POST only', requestId);
  }
  const body = (await req.json()) as {
    merchantId?: string;
    paymentId: string;
    email?: string;
    channel?: 'email' | 'sms' | 'whatsapp' | 'link';
  };
  const ctx = await requireMember(req, body.merchantId);
  const { data: payment } = await ctx.admin
    .from('payments')
    .select('*, merchants!inner(business_name, abn, timezone)')
    .eq('id', body.paymentId)
    .eq('merchant_id', ctx.merchantId)
    .maybeSingle();
  if (!payment) {
    return errorResponse(req, 404, 'not_found', 'Payment not found', requestId);
  }

  const appUrl = Deno.env.get('NEXT_PUBLIC_APP_URL') ?? 'https://app.example.com';
  const receiptUrl = `${appUrl}/r/${payment.receipt_token}`;
  const channel = body.channel ?? 'email';
  const email = body.email ?? payment.customer_email;
  const resendKey = Deno.env.get('RESEND_API_KEY');

  let status = 'logged';
  let providerMessageId: string | null = null;

  if (channel === 'email' && email && resendKey && !resendKey.includes('replace-me')) {
    const merchant = payment.merchants as { business_name: string; abn: string | null };
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: Deno.env.get('RESEND_FROM') ?? 'Namora <receipts@example.com>',
        to: [email],
        subject: `Receipt from ${merchant.business_name}`,
        text: `Thanks for your payment of ${(payment.amount_minor / 100).toFixed(2)} ${payment.currency}.\nReceipt: ${receiptUrl}`,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { id?: string };
      status = 'sent';
      providerMessageId = data.id ?? null;
    } else {
      status = 'failed';
      log('warn', 'Resend send failed', { requestId, status: res.status });
    }
  } else if (channel === 'email') {
    log('info', 'Receipt email logged (Resend not configured)', {
      requestId,
      paymentId: payment.id,
    });
    status = 'logged';
  }

  await ctx.admin.from('receipt_log').insert({
    merchant_id: ctx.merchantId,
    payment_id: payment.id,
    channel,
    recipient: email ?? null,
    status,
    provider_message_id: providerMessageId,
  });

  await writeAudit(ctx.admin, {
    actorUserId: ctx.userId,
    actorRole: ctx.role,
    merchantId: ctx.merchantId,
    action: 'receipt_sent',
    entityType: 'payment',
    entityId: payment.id,
    requestId,
    summary: { channel, status },
  });

  return jsonResponse({ receiptUrl, status }, 200, req);
});
