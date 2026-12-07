import { useState } from 'react';
import { Alert } from 'react-native';
import { Link, router } from 'expo-router';
import { Button, Field, Muted, Screen, Title } from '@/src/components/ui';
import { getSupabase } from '@/src/lib/supabase';
import { t } from '@/src/i18n';

export default function LoginScreen() {
  const m = t('en');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function onSubmit() {
    const supabase = getSupabase();
    if (!supabase) {
      Alert.alert(
        m.appName,
        'Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_* (see NEEDS_HUMAN.md). Opening demo home.',
      );
      router.replace('/(app)');
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      Alert.alert('Sign in failed', error.message);
      return;
    }
    router.replace('/(app)');
  }

  return (
    <Screen>
      <Title>{m.appName}</Title>
      <Muted>{m.signIn}</Muted>
      <Field
        label={m.email}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <Field label={m.password} secureTextEntry value={password} onChangeText={setPassword} />
      <Button label={m.signIn} onPress={onSubmit} />
      <Link href="/(auth)/signup">{m.createAccount}</Link>
    </Screen>
  );
}
