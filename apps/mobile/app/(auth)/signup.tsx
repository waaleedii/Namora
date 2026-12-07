import { useState } from 'react';
import { Alert } from 'react-native';
import { Link, router } from 'expo-router';
import { Button, Field, Muted, Screen, Title } from '@/src/components/ui';
import { getSupabase } from '@/src/lib/supabase';
import { t } from '@/src/i18n';

export default function SignupScreen() {
  const m = t('en');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function onSubmit() {
    const supabase = getSupabase();
    if (!supabase) {
      Alert.alert(m.appName, 'Supabase is not configured yet.');
      return;
    }
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { business_name: businessName } },
    });
    if (error) {
      Alert.alert('Sign up failed', error.message);
      return;
    }
    Alert.alert('Check your email', 'Confirm your account, then sign in.');
    router.replace('/(auth)/login');
  }

  return (
    <Screen>
      <Title>{m.createAccount}</Title>
      <Muted>{m.appName}</Muted>
      <Field label={m.businessName} value={businessName} onChangeText={setBusinessName} />
      <Field
        label={m.email}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <Field label={m.password} secureTextEntry value={password} onChangeText={setPassword} />
      <Button label={m.createAccount} onPress={onSubmit} />
      <Link href="/(auth)/login">{m.signIn}</Link>
    </Screen>
  );
}
