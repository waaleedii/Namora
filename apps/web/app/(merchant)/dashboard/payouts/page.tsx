export const metadata = { title: 'Payouts' };

export default function PayoutsPage() {
  return (
    <section className="stack">
      <h1>Payouts</h1>
      <p className="muted">
        Read-only. Balances are held by our payment partner and paid to your bank on their schedule.
        There is no withdraw action in {process.env.NEXT_PUBLIC_APP_NAME ?? 'this app'}.
      </p>
      <div className="panel">
        <p className="muted">Payout history appears here after your account is active.</p>
      </div>
    </section>
  );
}
