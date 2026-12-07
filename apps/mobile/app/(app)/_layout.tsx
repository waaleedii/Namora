import { Tabs } from 'expo-router';
import { t } from '@/src/i18n';

export default function AppTabs() {
  const m = t('en');
  return (
    <Tabs screenOptions={{ headerShown: true }}>
      <Tabs.Screen name="index" options={{ title: m.home }} />
      <Tabs.Screen name="request/index" options={{ title: m.requestPayment }} />
      <Tabs.Screen name="tap" options={{ title: m.tapToPay, href: null }} />
      <Tabs.Screen name="transactions/index" options={{ title: m.transactions }} />
      <Tabs.Screen name="payouts/index" options={{ title: m.payouts }} />
      <Tabs.Screen name="settings/index" options={{ title: m.settings }} />
      <Tabs.Screen name="onboarding/index" options={{ title: m.onboarding, href: null }} />
      <Tabs.Screen name="transactions/[id]" options={{ href: null, title: 'Payment' }} />
    </Tabs>
  );
}
