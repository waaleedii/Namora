import { router } from 'expo-router';
import { Button, Muted, Screen, Title } from '@/src/components/ui';
import { t } from '@/src/i18n';

export default function HomeScreen() {
  const m = t('en');
  return (
    <Screen>
      <Title>{m.appName}</Title>
      <Muted>{m.partnerFooter}</Muted>
      <Button label={m.requestPayment} onPress={() => router.push('/(app)/request')} />
      <Button label={m.tapToPay} onPress={() => router.push('/(app)/tap')} />
      <Button
        label={m.onboarding}
        secondary
        onPress={() => router.push('/(app)/onboarding')}
      />
      <Muted>{m.tapToPayComing}</Muted>
    </Screen>
  );
}
