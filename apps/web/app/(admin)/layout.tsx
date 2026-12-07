import { SiteHeader } from '@/src/components/SiteHeader';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dash-shell">
      <SiteHeader variant="admin" />
      <div className="dash-main">{children}</div>
    </div>
  );
}
