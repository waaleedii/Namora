'use client';

import { useState } from 'react';
import { createClient } from '@/src/lib/supabase/client';
import { callFunction } from '@/src/lib/api';

export function OnboardingStatus() {
  const [status, setStatus] = useState<Record<string, unknown> | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function token() {
    const supabase = createClient();
    return supabase ? (await supabase.auth.getSession()).data.session?.access_token : undefined;
  }

  async function refresh() {
    setMessage(null);
    try {
      const data = await callFunction<Record<string, unknown>>('merchant-status', {
        method: 'POST',
        token: await token(),
        body: JSON.stringify({}),
      });
      setStatus(data);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not refresh status');
    }
  }

  async function start() {
    setMessage(null);
    try {
      const data = await callFunction<{ url: string }>('merchant-onboard', {
        method: 'POST',
        token: await token(),
        body: JSON.stringify({
          returnUrl: `${window.location.origin}/dashboard/onboarding`,
          refreshUrl: `${window.location.origin}/dashboard/onboarding`,
        }),
      });
      window.location.href = data.url;
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not start onboarding');
    }
  }

  return (
    <div className="panel stack">
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <button className="btn" type="button" onClick={start}>
          Verify your business
        </button>
        <button className="btn secondary" type="button" onClick={refresh}>
          Refresh status
        </button>
      </div>
      {status && (
        <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{JSON.stringify(status, null, 2)}</pre>
      )}
      {message && <p className="muted">{message}</p>}
      <p className="muted">Payments stay blocked until charges are enabled.</p>
    </div>
  );
}
