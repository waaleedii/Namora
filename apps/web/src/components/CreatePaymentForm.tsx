'use client';

import { useState } from 'react';
import { createClient } from '@/src/lib/supabase/client';
import { callFunction } from '@/src/lib/api';

type CreateResult = {
  url: string;
  token: string;
  qrPayload: string;
  amountMinor: number;
  currency: string;
};

export function CreatePaymentForm() {
  const [amount, setAmount] = useState('25.00');
  const [description, setDescription] = useState('');
  const [result, setResult] = useState<CreateResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    setResult(null);
    try {
      const supabase = createClient();
      const session = supabase ? (await supabase.auth.getSession()).data.session : null;
      const dollars = Number(amount);
      if (!Number.isFinite(dollars) || dollars <= 0) throw new Error('Enter a valid amount');
      const amountMinor = Math.round(dollars * 100);
      const data = await callFunction<CreateResult>('payment-link-create', {
        method: 'POST',
        token: session?.access_token,
        body: JSON.stringify({
          amountMinor,
          currency: 'AUD',
          description: description || undefined,
          singleUse: true,
          expiresInMinutes: 60 * 24,
        }),
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create link');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="stack">
      <form className="form" onSubmit={onSubmit}>
        <label>
          Amount (AUD)
          <input
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </label>
        <label>
          Description
          <input value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <button className="btn" type="submit" disabled={pending}>
          {pending ? 'Creating…' : 'Create payment link'}
        </button>
      </form>
      {error && (
        <p role="alert" style={{ color: 'var(--danger)' }}>
          {error}
        </p>
      )}
      {result && (
        <div className="panel stack">
          <p>
            <strong>Share link</strong>
          </p>
          <p>
            <a href={result.url}>{result.url}</a>
          </p>
          <p className="muted">Open on a phone to show a QR, or copy/share via WhatsApp or SMS.</p>
          <button
            className="btn secondary"
            type="button"
            onClick={() => navigator.clipboard.writeText(result.url)}
          >
            Copy link
          </button>
        </div>
      )}
    </div>
  );
}
