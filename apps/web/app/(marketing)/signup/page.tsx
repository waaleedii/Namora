import { AuthForm } from '@/src/components/AuthForm';
import { APP_NAME } from '@/src/lib/brand';

export const metadata = { title: 'Create account' };

export default function SignupPage() {
  return (
    <main className="shell narrow stack-lg">
      <div className="stack">
        <h1>Create account</h1>
        <p className="muted">
          Register {APP_NAME}, then verify your business with our payment partner.
        </p>
      </div>
      <div className="panel">
        <AuthForm mode="signup" />
      </div>
    </main>
  );
}
