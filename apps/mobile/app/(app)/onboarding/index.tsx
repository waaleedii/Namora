import { Alert, Linking } from 'react-native';
import { Button, Muted, Screen, Title } from '@/src/components/ui';
import { callFunction, getSupabase } from '@/src/lib/supabase';
import { t } from '@/src/i18n';

export default function OnboardingScreen() {
  const m = t('en');

  async function start() {
    try {
      const supabase = getSupabase();
      const session = supabase ? (await supabase.auth.getSession()).data.session : null;
      if (!session) {
        Alert.alert(m.appName, 'Sign in with Supabase configured to start verification.');
        return;
      }
      const data = await callFunction<{ url: string }>('merchant-onboard', {
        method: 'POST',
        accessToken: session.access_token,
        body: JSON.stringify({}),
      });
      await Linking.openURL(data.url);
    } catch (err) {
      Alert.alert('Onboarding', err instanceof Error ? err.message : 'Error');
    }
  }

  async function refresh() {
    try {
      const supabase = getSupabase();
      const session = supabase ? (await supabase.auth.getSession()).data.session : null;
      if (!session) return;
      const data = await callFunction<Record<string, unknown>>('merchant-status', {
        method: 'POST',
        accessToken: session.access_token,
        body: JSON.stringify({}),
      });
      Alert.alert('Status', JSON.stringify(data, null, 2));
    } catch (err) {
      Alert.alert('Status', err instanceof Error ? err.message : 'Error');
    }
  }

  return (
    <Screen>
      <Title>{m.onboarding}</Title>
      <Muted>
        Identity and bank details are collected on our payment partner’s hosted page. Payments stay
        blocked until charges are enabled.
      </Muted>
      <Button label={m.onboarding} onPress={start} />
      <Button label="Refresh status" secondary onPress={refresh} />
    </Screen>
  );
}
