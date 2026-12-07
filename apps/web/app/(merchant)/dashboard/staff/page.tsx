import { StaffInviteForm } from '@/src/components/StaffInviteForm';

export const metadata = { title: 'Staff' };

export default function StaffPage() {
  return (
    <section className="stack">
      <h1>Staff</h1>
      <p className="muted">Owners can invite staff. Staff refund limits default to zero.</p>
      <div className="panel">
        <StaffInviteForm />
      </div>
    </section>
  );
}
