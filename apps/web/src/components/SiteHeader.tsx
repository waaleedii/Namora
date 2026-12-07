import Link from 'next/link';
import { APP_NAME } from '@/src/lib/brand';

export function SiteHeader({ variant = 'public' }: { variant?: 'public' | 'merchant' | 'admin' }) {
  const home = variant === 'admin' ? '/admin' : variant === 'merchant' ? '/dashboard' : '/';

  if (variant === 'merchant' || variant === 'admin') {
    return (
      <aside className="dash-side" aria-label="Primary">
        <Link href={home} className="wordmark">
          {APP_NAME}
        </Link>
        {variant === 'merchant' && (
          <>
            <Link href="/dashboard">Home</Link>
            <Link href="/dashboard/transactions">Transactions</Link>
            <Link href="/dashboard/payouts">Payouts</Link>
            <Link href="/dashboard/staff">Staff</Link>
            <Link href="/dashboard/settings">Settings</Link>
            <Link href="/dashboard/onboarding">Verification</Link>
          </>
        )}
        {variant === 'admin' && <Link href="/admin">Merchants</Link>}
      </aside>
    );
  }

  return (
    <header className="site-header">
      <Link href={home} className="wordmark">
        {APP_NAME}
      </Link>
      <nav className="site-nav" aria-label="Account">
        <Link href="/login">Sign in</Link>
        <Link href="/signup" className="is-primary">
          Create account
        </Link>
      </nav>
    </header>
  );
}
