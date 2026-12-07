import Link from 'next/link';
import { APP_NAME } from '@/src/lib/brand';
import { CreatePaymentForm } from '@/src/components/CreatePaymentForm';

export const metadata = { title: 'Dashboard' };

export default function DashboardHome() {
  return (
    <section className="stack">
      <h1>{APP_NAME} home</h1>
      <p className="muted">
        Request a payment link, or open the mobile app for Tap to Pay. Taking payments requires an
        active verified business.
      </p>
      <div className="panel stack">
        <h2>Request payment</h2>
        <CreatePaymentForm />
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Link className="btn secondary" href="/dashboard/onboarding">
          Verification status
        </Link>
        <Link className="btn secondary" href="/dashboard/transactions">
          Transactions
        </Link>
        <Link className="btn secondary" href="/dashboard/payouts">
          Payouts (read-only)
        </Link>
      </div>
    </section>
  );
}
