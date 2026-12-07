export const metadata = { title: 'Settings' };

export default function SettingsPage() {
  return (
    <section className="stack">
      <h1>Settings</h1>
      <div className="panel stack">
        <p>Business profile, receipt template, tips, share message, and notifications.</p>
        <p className="muted">
          Currency fields support AUD (default). PKR remains in the schema but is disabled for AU
          merchants.
        </p>
        <p className="muted">
          Account deletion / data export: soft-delete flow; retention TODO(UNKNOWN).
        </p>
      </div>
    </section>
  );
}
