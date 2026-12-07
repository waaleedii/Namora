import Link from 'next/link';
import { SiteHeader } from '@/src/components/SiteHeader';
import { APP_NAME } from '@/src/lib/brand';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader variant="public" />
      {children}
      <footer className="site-footer">
        <p className="wordmark" style={{ fontSize: '1.25rem' }}>
          {APP_NAME}
        </p>
        <nav aria-label="Legal">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/refunds">Refunds</Link>
          <Link href="/support">Support</Link>
        </nav>
        <p className="muted" style={{ fontSize: 'var(--text-small)', margin: 0 }}>
          Payments processed by our licensed payment partner.
        </p>
      </footer>
    </>
  );
}
