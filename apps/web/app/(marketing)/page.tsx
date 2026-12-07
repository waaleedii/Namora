import Link from 'next/link';
import { APP_NAME } from '@/src/lib/brand';

export default function HomePage() {
  return (
    <main>
      <section className="hero-stage" aria-label="Introduction">
        <div className="hero-copy">
          <p className="brand">{APP_NAME}</p>
          <h1 style={{ fontSize: 'clamp(1.5rem, 3.2vw, 2rem)', fontWeight: 500 }}>
            Take taps on the phone you carry
          </h1>
          <p className="lede">
            For Australian shops. Money settles to your bank; {APP_NAME} never holds it.
          </p>
          <div className="hero-actions">
            <Link className="btn" href="/signup">
              Get started
            </Link>
            <Link className="btn secondary" href="/login">
              Sign in
            </Link>
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="phone-terminal">
            <div className="bezel-mark" />
            <div className="screen">
              <p className="caption">Tap to Pay</p>
              <div>
                <div className="tap-ring" />
                <p className="amount">A$25.00</p>
              </div>
              <p className="caption">Hold card or phone near the top</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <h2>One phone. Two ways to get paid</h2>
        <div className="feature-row">
          <article className="feature">
            <h3>Tap to Pay</h3>
            <p>
              Contactless cards and wallets on your own phone in a development build, with no
              separate reader hardware.
            </p>
          </article>
          <article className="feature">
            <h3>Pay by link</h3>
            <p>
              Create a link, show a QR code, or share over WhatsApp and SMS when the customer is not
              at the counter.
            </p>
          </article>
          <article className="feature">
            <h3>Your bank, not ours</h3>
            <p>
              You stay seller of record. Balances sit with the payment partner and pay out on their
              schedule. There is no withdraw button here.
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}
