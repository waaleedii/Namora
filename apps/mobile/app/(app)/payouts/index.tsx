import { Muted, Screen, Title } from '@/src/components/ui';
import { t } from '@/src/i18n';

export default function PayoutsScreen() {
  const m = t('en');
  return (
    <Screen>
      <Title>{m.payouts}</Title>
      <Muted>{m.payoutsNote}</Muted>
      <Muted>There is no withdraw button. Payout timing is set by the payment partner.</Muted>
    </Screen>
  );
}
