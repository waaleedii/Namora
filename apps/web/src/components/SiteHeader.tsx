import Link from 'next/link';
import { APP_NAME } from '@/src/lib/brand';

export function SiteHeader({ variant = 'public' }: { variant?: 'public' | 'merchant' | 'admin' }) {
  return (
    <header className="nav">
      <Link href={variant === 'admin' ? '/admin' : variant === 'merchant' ? '/dashboard' : '/'}>
        <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>
          {APP_NAME}
        </strong>
      </Link>
      <nav style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {variant === 'public' && (
          <>
            <Link href="/login">Sign in</Link>
            <Link href="/signup">Create account</Link>
          </>
        )}
        {variant === 'merchant' && (
          <>
            <Link href="/dashboard">Home</Link>
            <Link href="/dashboard/transactions">Transactions</Link>
            <Link href="/dashboard/payouts">Payouts</Link>
            <Link href="/dashboard/staff">Staff</Link>
            <Link href="/dashboard/settings">Settings</Link>
          </>
        )}
        {variant === 'admin' && <Link href="/admin">Merchants</Link>}
      </nav>
    </header>
  );
}
