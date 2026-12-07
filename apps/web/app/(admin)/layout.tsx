import { SiteHeader } from '@/src/components/SiteHeader';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader variant="admin" />
      <main>{children}</main>
    </>
  );
}
