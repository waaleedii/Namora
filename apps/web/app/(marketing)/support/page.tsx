import { APP_NAME } from '@/src/lib/brand';

export const metadata = { title: 'Support' };

export default function SupportPage() {
  return (
    <main className="shell narrow">
      <article className="stack panel">
        <p className="badge">Template — needs legal review</p>
        <h1>Support</h1>
        <p>
          For {APP_NAME} product help, contact the operator (email TBD). For payment settlement or
          card issues, your licensed payment partner’s support channels apply.
        </p>
      </article>
    </main>
  );
}
