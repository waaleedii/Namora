'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Elements,
  PaymentElement,
  ExpressCheckoutElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';
import { loadStripe, type Stripe } from '@stripe/stripe-js';
import { callFunction } from '@/src/lib/api';

type Session = {
  clientSecret: string;
  publishableKey: string;
  connectedAccountId: string;
};

function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setPending(true);
    setMessage(null);
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.href,
      },
    });
    if (error) setMessage(error.message ?? 'Payment failed');
    setPending(false);
  }

  return (
    <form className="stack" onSubmit={onSubmit}>
      <ExpressCheckoutElement
        onConfirm={async () => {
          /* handled by Elements */
        }}
      />
      <p className="muted" style={{ textAlign: 'center' }}>
        or pay by card
      </p>
      <PaymentElement />
      <button className="btn" type="submit" disabled={!stripe || pending}>
        {pending ? 'Processing…' : 'Pay now'}
      </button>
      {message && (
        <p role="alert" style={{ color: 'var(--danger)' }}>
          {message}
        </p>
      )}
    </form>
  );
}

export function PayPageClient({ token, demo }: { token: string; demo?: boolean }) {
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mode = process.env.NEXT_PUBLIC_PAY_PAGE_MODE ?? process.env.PAY_PAGE_MODE ?? 'embedded';

  useEffect(() => {
    if (demo) return;
    callFunction<Session>('pay-session-create', {
      method: 'POST',
      body: JSON.stringify({ token }),
    })
      .then(setSession)
      .catch((err: Error) => setError(err.message));
  }, [token, demo]);

  const stripePromise = useMemo(() => {
    if (!session?.publishableKey) return null;
    return loadStripe(session.publishableKey, {
      stripeAccount: session.connectedAccountId,
    }) as Promise<Stripe | null>;
  }, [session]);

  if (demo) {
    return (
      <div className="panel stack">
        <p>
          Demo mode: connect Supabase + Stripe test keys to collect a real Payment Element / Express
          Checkout payment.
        </p>
        <p className="muted">
          Hosted fallback: set PAY_PAGE_MODE=hosted to redirect to Checkout when wallets need a
          registered domain.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="panel">
        <p style={{ color: 'var(--danger)' }}>{error}</p>
        {mode === 'hosted' && (
          <p className="muted">Try again or ask the merchant for a new link.</p>
        )}
      </div>
    );
  }

  if (!session || !stripePromise) {
    return <p className="muted">Preparing secure payment…</p>;
  }

  return (
    <div className="panel">
      <Elements
        stripe={stripePromise}
        options={{
          clientSecret: session.clientSecret,
          appearance: { theme: 'stripe' },
        }}
      >
        <CheckoutForm />
      </Elements>
    </div>
  );
}
