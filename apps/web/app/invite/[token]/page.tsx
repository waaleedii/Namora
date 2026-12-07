import { StaffAcceptClient } from '@/src/components/StaffAcceptClient';

export const metadata = { title: 'Accept invite' };

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <main className="stack" style={{ maxWidth: 480, paddingTop: 48 }}>
      <h1>Join the team</h1>
      <p className="muted">Sign in with the invited email, then accept.</p>
      <StaffAcceptClient token={token} />
    </main>
  );
}
