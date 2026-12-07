import { SiteHeader } from '@/src/components/SiteHeader';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader variant="public" />
      <main>{children}</main>
    </>
  );
}
