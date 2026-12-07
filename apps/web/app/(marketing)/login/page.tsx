import { AuthForm } from '@/src/components/AuthForm';
import { APP_NAME } from '@/src/lib/brand';

export const metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <main className="shell narrow stack-lg">
      <div className="stack">
        <h1>Sign in</h1>
        <p className="muted">Use the email you registered with {APP_NAME}.</p>
      </div>
      <div className="panel">
        <AuthForm mode="login" />
      </div>
    </main>
  );
}
