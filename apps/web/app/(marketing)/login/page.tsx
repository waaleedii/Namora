import { AuthForm } from '@/src/components/AuthForm';
import { APP_NAME } from '@/src/lib/brand';

export const metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <section className="stack" style={{ maxWidth: 480 }}>
      <h1>Sign in to {APP_NAME}</h1>
      <p className="muted">Use the email you registered with.</p>
      <AuthForm mode="login" />
    </section>
  );
}
