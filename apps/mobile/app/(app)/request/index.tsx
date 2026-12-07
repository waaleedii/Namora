import { useState } from 'react';
import { Alert, Linking, Share, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as SMS from 'expo-sms';
import QRCode from 'react-native-qrcode-svg';
import { Button, Field, Muted, Screen, Title } from '@/src/components/ui';
import { callFunction, getSupabase } from '@/src/lib/supabase';
import { t } from '@/src/i18n';
import { palette } from '@/src/theme/tokens';

const c = palette('light');

export default function RequestPaymentScreen() {
  const m = t('en');
  const [amount, setAmount] = useState('25.00');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState<string | null>(null);

  async function create() {
    try {
      const supabase = getSupabase();
      const session = supabase ? (await supabase.auth.getSession()).data.session : null;
      const amountMinor = Math.round(Number(amount) * 100);
      if (!Number.isFinite(amountMinor) || amountMinor < 100) {
        throw new Error('Enter at least $1.00');
      }
      if (!session) {
        const demo = `https://app.example.com/pay/demo_${Date.now()}`;
        setUrl(demo);
        Alert.alert(m.appName, 'Demo link (configure Supabase to create real requests).');
        return;
      }
      const data = await callFunction<{ url: string }>('payment-link-create', {
        method: 'POST',
        accessToken: session.access_token,
        body: JSON.stringify({
          amountMinor,
          currency: 'AUD',
          description: description || undefined,
          singleUse: true,
          expiresInMinutes: 60 * 24,
        }),
      });
      setUrl(data.url);
    } catch (err) {
      Alert.alert('Could not create link', err instanceof Error ? err.message : 'Error');
    }
  }

  async function copy() {
    if (!url) return;
    await Clipboard.setStringAsync(url);
    Alert.alert('Copied', url);
  }

  async function whatsapp() {
    if (!url) return;
    const text = encodeURIComponent(`Please pay via ${m.appName}: ${url}`);
    await Linking.openURL(`https://wa.me/?text=${text}`);
  }

  async function sms() {
    if (!url) return;
    const available = await SMS.isAvailableAsync();
    if (!available) {
      await Share.share({ message: `Please pay via ${m.appName}: ${url}` });
      return;
    }
    await SMS.sendSMSAsync([], `Please pay via ${m.appName}: ${url}`);
  }

  async function nativeShare() {
    if (!url) return;
    await Share.share({ message: `Please pay via ${m.appName}: ${url}`, url });
  }

  return (
    <Screen>
      <Title>{m.requestPayment}</Title>
      <Field label={m.amount} keyboardType="decimal-pad" value={amount} onChangeText={setAmount} />
      <Field label={m.description} value={description} onChangeText={setDescription} />
      <Button label={m.createLink} onPress={create} />
      {url && (
        <View style={{ gap: 12, alignItems: 'center' }}>
          <QRCode value={url} size={168} backgroundColor={c.bgElevated} color={c.ink} />
          <Muted>{url}</Muted>
          <Button label={m.copyLink} secondary onPress={copy} />
          <Button label={m.shareWhatsApp} secondary onPress={whatsapp} />
          <Button label={m.shareSms} secondary onPress={sms} />
          <Button label="Share…" secondary onPress={nativeShare} />
        </View>
      )}
    </Screen>
  );
}
