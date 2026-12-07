import { APP_NAME } from '@/src/lib/brand';

export const metadata = { title: `Receipt · ${APP_NAME}` };

async function loadReceipt(token: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !anon || base.includes('YOUR-PROJECT')) {
    return {
      businessName: 'Demo Merchant',
      amountMinor: 2500,
      currency: 'AUD',
      status: 'succeeded',
      receiptNumber: 'R-DEMO',
      footer:
        'Payments processed by our licensed payment partner. This platform does not hold funds.',
      demo: true,
    };
  }
  const res = await fetch(
    `${base}/functions/v1/receipt-public?token=${encodeURIComponent(token)}`,
    { headers: { apikey: anon }, cache: 'no-store' },
  );
  if (!res.ok) return null;
  return res.json();
}

export default async function ReceiptPage({
  params,
}: {
  params: Promise<{ receiptToken: string }>;
}) {
  const { receiptToken } = await params;
  const receipt = await loadReceipt(receiptToken);
  if (!receipt) {
    return (
      <main className="stack">
        <h1>Receipt not found</h1>
      </main>
    );
  }
  return (
    <main className="stack" style={{ maxWidth: 520, paddingTop: 48 }}>
      <p className="brand" style={{ fontSize: '1.75rem' }}>
        {APP_NAME}
      </p>
      <h1>Receipt</h1>
      <div className="panel stack">
        <p>
          <strong>{receipt.businessName}</strong>
        </p>
        {receipt.abn && <p className="muted">ABN {receipt.abn}</p>}
        <p style={{ fontSize: '1.5rem' }}>
          {(receipt.amountMinor / 100).toFixed(2)} {receipt.currency}
        </p>
        <p className="muted">Status: {receipt.status}</p>
        {receipt.receiptNumber && <p className="muted">#{receipt.receiptNumber}</p>}
        {receipt.cardLast4 && (
          <p className="muted">
            {receipt.cardBrand} ···· {receipt.cardLast4}
          </p>
        )}
      </div>
      <p className="footer-note">{receipt.footer}</p>
    </main>
  );
}
