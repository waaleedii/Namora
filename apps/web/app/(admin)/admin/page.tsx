import { APP_NAME } from '@/src/lib/brand';

export const metadata = { title: 'Admin' };

export default function AdminPage() {
  return (
    <section className="stack">
      <h1>{APP_NAME} admin</h1>
      <p className="muted">
        Platform admins can list merchants, suspend/unsuspend (blocks new payments only — never
        moves funds), adjust limits/fees, view audit logs, and replay webhooks.
      </p>
      <div className="panel">
        <p className="muted">Connect Supabase and sign in as a platform admin to load merchants.</p>
      </div>
    </section>
  );
}
