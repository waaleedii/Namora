import { Alert } from 'react-native';
import { router } from 'expo-router';
import { Button, Muted, Screen, Title } from '@/src/components/ui';
import { getSupabase } from '@/src/lib/supabase';
import { t } from '@/src/i18n';

export default function SettingsScreen() {
  const m = t('en');

  async function signOut() {
    const supabase = getSupabase();
    await supabase?.auth.signOut();
    router.replace('/(auth)/login');
  }

  return (
    <Screen>
      <Title>{m.settings}</Title>
      <Muted>Business profile, receipt template, tips, share message, notifications.</Muted>
      <Muted>AUD default. PKR fields exist in schema but stay disabled for AU.</Muted>
      <Button label={m.onboarding} secondary onPress={() => router.push('/(app)/onboarding')} />
      <Button
        label="Sign out"
        secondary
        onPress={() => {
          void signOut().catch((e) => Alert.alert('Error', String(e)));
        }}
      />
      <Muted>{m.partnerFooter}</Muted>
    </Screen>
  );
}
