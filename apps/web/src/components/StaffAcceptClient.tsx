'use client';

import { useState } from 'react';
import { createClient } from '@/src/lib/supabase/client';
import { callFunction } from '@/src/lib/api';

export function StaffAcceptClient({ token }: { token: string }) {
  const [message, setMessage] = useState<string | null>(null);

  async function accept() {
    setMessage(null);
    try {
      const supabase = createClient();
      const session = supabase ? (await supabase.auth.getSession()).data.session : null;
      if (!session) {
        setMessage('Sign in first, then return to this invite link.');
        return;
      }
      await callFunction('staff-accept', {
        method: 'POST',
        token: session.access_token,
        body: JSON.stringify({ token }),
      });
      setMessage('Invite accepted. Open the dashboard.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not accept invite');
    }
  }

  return (
    <div className="panel stack">
      <button className="btn" type="button" onClick={accept}>
        Accept invite
      </button>
      {message && <p className="muted">{message}</p>}
    </div>
  );
}
