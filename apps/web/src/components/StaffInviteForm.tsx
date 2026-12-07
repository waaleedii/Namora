'use client';

import { useState } from 'react';
import { createClient } from '@/src/lib/supabase/client';
import { callFunction } from '@/src/lib/api';

export function StaffInviteForm() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    try {
      const supabase = createClient();
      const session = supabase ? (await supabase.auth.getSession()).data.session : null;
      const data = await callFunction<{ inviteUrl: string }>('staff-invite', {
        method: 'POST',
        token: session?.access_token,
        body: JSON.stringify({ email, role: 'staff' }),
      });
      setMessage(`Invite created: ${data.inviteUrl}`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Invite failed');
    }
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      <label>
        Staff email
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <button className="btn" type="submit">
        Send invite
      </button>
      {message && <p className="muted">{message}</p>}
    </form>
  );
}
