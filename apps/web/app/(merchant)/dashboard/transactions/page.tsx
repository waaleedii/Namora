import Link from 'next/link';

export const metadata = { title: 'Transactions' };

export default function TransactionsPage() {
  return (
    <section className="stack">
      <h1>Transactions</h1>
      <p className="muted">
        Filter by status, date, and channel once Supabase is linked. CSV export is available from
        this list in a later pass when live data is present.
      </p>
      <div className="panel">
        <table className="table">
          <thead>
            <tr>
              <th>When</th>
              <th>Amount</th>
              <th>Channel</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={4} className="muted">
                No transactions yet. Create a payment link from <Link href="/dashboard">Home</Link>.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
