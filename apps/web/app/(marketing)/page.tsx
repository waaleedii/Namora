import Link from 'next/link';
import { APP_NAME } from '@/src/lib/brand';

export default function HomePage() {
  return (
    <section className="hero">
      <p className="brand">{APP_NAME}</p>
      <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', margin: 0, fontWeight: 600 }}>
        Take card taps and payment links on the phone you already carry.
      </h1>
      <p className="lede">
        Built for small Australian shops. Money goes to your own bank account through our licensed
        payment partner. {APP_NAME} is software only — we never hold your funds.
      </p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Link className="btn" href="/signup">
          Get started
        </Link>
        <Link className="btn secondary" href="/login">
          Sign in
        </Link>
      </div>
      <p className="footer-note">Payments processed by our licensed payment partner.</p>
    </section>
  );
}
