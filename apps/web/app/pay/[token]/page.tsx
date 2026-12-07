import { APP_NAME } from '@/src/lib/brand';
import { PayPageClient } from '@/src/components/PayPageClient';

export const metadata = { title: `Pay · ${APP_NAME}` };

async function loadPublicRequest(token: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !anon || base.includes('YOUR-PROJECT')) {
    return {
      business_name: 'Demo Merchant',
      amount_minor: 2500,
      currency: 'AUD',
      description: 'Demo payment (configure Supabase to load live requests)',
      status: 'pending',
      expires_at: new Date(Date.now() + 86400_000).toISOString(),
      demo: true,
    };
  }
  const res = await fetch(
    `${base}/functions/v1/pay-request-view?token=${encodeURIComponent(token)}`,
    {
      headers: { apikey: anon },
      cache: 'no-store',
    },
  );
  if (!res.ok) return null;
  return res.json();
}

function formatAud(amountMinor: number, currency: string) {
  const major = (amountMinor / 100).toFixed(2);
  return currency === 'AUD' ? `A$${major}` : `${major} ${currency}`;
}

export default async function PayPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const request = await loadPublicRequest(token);

  if (!request) {
    return (
      <main className="shell pay stack">
        <p className="wordmark">{APP_NAME}</p>
        <h1>Payment not found</h1>
        <p className="muted">This link is invalid or no longer available.</p>
      </main>
    );
  }

  const expired =
    request.status === 'expired' ||
    request.status === 'cancelled' ||
    new Date(request.expires_at) < new Date();
  const paid = request.status === 'paid';

  return (
    <main className="shell pay">
      <div className="pay-card">
        <p className="wordmark">{APP_NAME}</p>
        <p className="merchant">{request.business_name}</p>
        <p className="money">{formatAud(request.amount_minor, request.currency)}</p>
        {request.description ? <p className="muted">{request.description}</p> : null}

        {paid && <p className="panel">This payment is already complete. Thank you.</p>}
        {expired && !paid && (
          <p className="panel">This payment link has expired or been cancelled.</p>
        )}
        {!paid && !expired && <PayPageClient token={token} demo={Boolean(request.demo)} />}

        <p className="footer-note" style={{ marginTop: 0 }}>
          Payments processed by our licensed payment partner.
        </p>
      </div>
    </main>
  );
}
