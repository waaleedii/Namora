import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { Button, Field, Muted, Screen, Title } from '@/src/components/ui';
import { callFunction, getSupabase } from '@/src/lib/supabase';

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [amount, setAmount] = useState('');

  async function refund() {
    try {
      const supabase = getSupabase();
      const session = supabase ? (await supabase.auth.getSession()).data.session : null;
      if (!session) {
        Alert.alert('Sign in required', 'Configure Supabase and sign in to refund.');
        return;
      }
      await callFunction('payment-refund', {
        method: 'POST',
        accessToken: session.access_token,
        body: JSON.stringify({
          paymentId: id,
          amountMinor: amount ? Math.round(Number(amount) * 100) : undefined,
          idempotencyKey: `mobile_refund_${id}_${Date.now()}`,
        }),
      });
      Alert.alert('Refund submitted', 'Final status comes from the payment partner webhook.');
    } catch (err) {
      Alert.alert('Refund failed', err instanceof Error ? err.message : 'Error');
    }
  }

  return (
    <Screen>
      <Title>Payment</Title>
      <Muted>{String(id)}</Muted>
      <Field
        label="Refund amount (blank = full)"
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
      />
      <Button label="Issue refund" onPress={refund} />
    </Screen>
  );
}
