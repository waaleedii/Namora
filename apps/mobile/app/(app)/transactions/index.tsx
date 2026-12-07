import { FlatList } from 'react-native';
import { router } from 'expo-router';
import { Button, Muted, Screen, Title } from '@/src/components/ui';
import { t } from '@/src/i18n';

const DEMO = [
  { id: 'demo-1', label: 'A$25.00 · pay_page · succeeded' },
  { id: 'demo-2', label: 'A$12.50 · payment_link · pending' },
];

export default function TransactionsScreen() {
  const m = t('en');
  return (
    <Screen>
      <Title>{m.transactions}</Title>
      <Muted>Live rows load from Supabase when configured.</Muted>
      <FlatList
        data={DEMO}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => (
          <Button
            secondary
            label={item.label}
            onPress={() => router.push(`/(app)/transactions/${item.id}`)}
          />
        )}
      />
    </Screen>
  );
}
