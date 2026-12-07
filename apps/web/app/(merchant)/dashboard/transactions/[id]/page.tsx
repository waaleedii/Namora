import Link from 'next/link';
import { RefundForm } from '@/src/components/RefundForm';

export default async function TransactionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <section className="stack">
      <p>
        <Link href="/dashboard/transactions">← Transactions</Link>
      </p>
      <h1>Payment</h1>
      <p className="muted">ID: {id}</p>
      <div className="panel stack">
        <p>Detail loads from Supabase when configured (amount, fees, last4, timeline).</p>
        <RefundForm paymentId={id} />
      </div>
    </section>
  );
}
