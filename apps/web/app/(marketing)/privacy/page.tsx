import { APP_NAME } from '@/src/lib/brand';

export const metadata = { title: 'Privacy' };

export default function PrivacyPage() {
  return (
    <main className="shell narrow">
      <article className="stack panel">
        <p className="badge">Template — needs legal review</p>
        <h1>Privacy</h1>
        <p>
          {APP_NAME} is a software platform. Each merchant is the seller of record. Identity and
          bank details for payments are collected by our licensed payment partner, not stored by{' '}
          {APP_NAME} as documents or account numbers.
        </p>
        <p>
          We store account profile data, transaction metadata (amounts, status, last4 when provided
          by the partner), and operational logs needed to run the service. Australian Privacy Act
          1988 considerations may apply — operator to confirm.
        </p>
      </article>
    </main>
  );
}
