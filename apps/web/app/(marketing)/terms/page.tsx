import { APP_NAME } from '@/src/lib/brand';

export const metadata = { title: 'Terms' };

export default function TermsPage() {
  return (
    <main className="shell narrow">
      <article className="stack panel">
        <p className="badge">Template — needs legal review</p>
        <h1>Terms of use</h1>
        <p>
          {APP_NAME} provides software for requesting and accepting payments. {APP_NAME} does not
          hold customer or merchant funds. Payouts are made by the licensed payment partner to the
          merchant’s own bank account on the partner’s schedule.
        </p>
        <p>Merchants are responsible for their goods/services, tax, and customer disputes.</p>
      </article>
    </main>
  );
}
