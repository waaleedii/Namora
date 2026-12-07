import { SiteHeader } from '@/src/components/SiteHeader';

export default function MerchantLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dash-shell">
      <SiteHeader variant="merchant" />
      <div className="dash-main">{children}</div>
    </div>
  );
}
