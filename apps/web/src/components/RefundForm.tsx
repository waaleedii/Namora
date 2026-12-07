'use client';

import { useState } from 'react';
import { createClient } from '@/src/lib/supabase/client';
import { callFunction } from '@/src/lib/api';

export function RefundForm({ paymentId }: { paymentId: string }) {
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setMessage(null);
    try {
      const supabase = createClient();
      const session = supabase ? (await supabase.auth.getSession()).data.session : null;
      const amountMinor = amount ? Math.round(Number(amount) * 100) : undefined;
      const idempotencyKey = `refund_${paymentId}_${Date.now()}`;
      await callFunction('payment-refund', {
        method: 'POST',
        token: session?.access_token,
        body: JSON.stringify({ paymentId, amountMinor, idempotencyKey }),
      });
      setMessage('Refund submitted. Status updates via webhook.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Refund failed');
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      <h2>Refund</h2>
      <label>
        Amount (leave blank for full)
        <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? 'Submitting…' : 'Issue refund'}
      </button>
      {message && <p className="muted">{message}</p>}
    </form>
  );
}
