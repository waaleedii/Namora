import { SiteHeader } from '@/src/components/SiteHeader';

export default function MerchantLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader variant="merchant" />
      <main>{children}</main>
    </>
  );
}
