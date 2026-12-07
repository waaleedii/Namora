import { OnboardingStatus } from '@/src/components/OnboardingStatus';

export const metadata = { title: 'Verification' };

export default function OnboardingPage() {
  return (
    <section className="stack">
      <h1>Verify your business</h1>
      <p className="muted">
        Identity and bank details are collected on our payment partner’s hosted page. We only store
        account status.
      </p>
      <OnboardingStatus />
    </section>
  );
}
