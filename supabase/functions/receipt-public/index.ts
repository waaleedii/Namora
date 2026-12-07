import { serveFunction, jsonResponse, errorResponse } from '../_shared/handler.ts';
import { serviceClient } from '../_shared/supabase.ts';

serveFunction('receipt-public', async (req, requestId) => {
  const token =
    req.method === 'GET'
      ? new URL(req.url).searchParams.get('token')
      : ((await req.json().catch(() => ({}))) as { token?: string }).token;
  if (!token) {
    return errorResponse(req, 400, 'missing_token', 'token required', requestId);
  }
  const admin = serviceClient();
  const { data: payment } = await admin
    .from('payments')
    .select(
      'amount_minor, currency, status, receipt_number, card_brand, card_last4, wallet_type, succeeded_at, description, reference, merchants!inner(business_name, abn)',
    )
    .eq('receipt_token', token)
    .maybeSingle();
  if (!payment) {
    return errorResponse(req, 404, 'not_found', 'Receipt not found', requestId);
  }
  const merchant = payment.merchants as { business_name: string; abn: string | null };
  return jsonResponse(
    {
      businessName: merchant.business_name,
      abn: merchant.abn,
      amountMinor: payment.amount_minor,
      currency: payment.currency,
      status: payment.status,
      receiptNumber: payment.receipt_number,
      cardBrand: payment.card_brand,
      cardLast4: payment.card_last4,
      walletType: payment.wallet_type,
      succeededAt: payment.succeeded_at,
      description: payment.description,
      reference: payment.reference,
      footer:
        'Payments processed by our licensed payment partner. This platform does not hold funds.',
    },
    200,
    req,
  );
});
