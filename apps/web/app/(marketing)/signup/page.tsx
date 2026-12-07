import { AuthForm } from '@/src/components/AuthForm';
import { APP_NAME } from '@/src/lib/brand';

export const metadata = { title: 'Create account' };

export default function SignupPage() {
  return (
    <section className="stack" style={{ maxWidth: 480 }}>
      <h1>Create your {APP_NAME} account</h1>
      <p className="muted">You’ll verify your business with our payment partner next.</p>
      <AuthForm mode="signup" />
    </section>
  );
}
