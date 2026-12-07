import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus, Platform, View } from 'react-native';
import { router } from 'expo-router';
import * as Location from 'expo-location';
import * as Network from 'expo-network';
import { useStripeTerminal } from '@stripe/stripe-terminal-react-native';
import { tryTransitionTap, type TapToPayState } from '@namora/core';
import { Button, Field, Muted, Screen, Title } from '@/src/components/ui';
import { createTerminalPaymentIntent, ensureTerminalLocation } from '@/src/lib/tap-to-pay/api';
import { checkSoftEligibility } from '@/src/lib/tap-to-pay/eligibility';
import { iosRealTapBlockedMessage, useSimulatedReader } from '@/src/lib/tap-to-pay/flags';
import { tapStateBody, tapStateTitle } from '@/src/lib/tap-to-pay/copy';
import { getSupabase } from '@/src/lib/supabase';

const HOW_TO_TAP_KEY = 'namora_how_to_tap_seen';

export default function TapToPayScreen() {
  const simulated = useSimulatedReader();
  const iosNote = iosRealTapBlockedMessage();
  const [state, setState] = useState<TapToPayState>('idle');
  const [detail, setDetail] = useState<string | undefined>();
  const [amount, setAmount] = useState('25.00');
  const [locationId, setLocationId] = useState<string | null>(null);
  const [updateWarning, setUpdateWarning] = useState<string | null>(null);
  const connectingRef = useRef(false);
  const stateRef = useRef<TapToPayState>('idle');

  const go = useCallback((next: TapToPayState, message?: string) => {
    const applied = tryTransitionTap(stateRef.current, next);
    stateRef.current = applied;
    setState(applied);
    if (message !== undefined) setDetail(message);
  }, []);

  const {
    initialize,
    easyConnect,
    disconnectReader,
    connectedReader,
    retrievePaymentIntent,
    collectPaymentMethod,
    confirmPaymentIntent,
    cancelCollectPaymentMethod,
  } = useStripeTerminal({
    onDidUpdateRequirementsAvailable: (requirements) => {
      const names = requirements.map((r) => r.type).join(', ');
      setUpdateWarning(
        `Upcoming requirement: ${names || 'OS / SDK update'}. Update this phone soon to keep taking taps.`,
      );
      go('update_required', names);
    },
    onDidRequestReaderInput: (options) => {
      go('awaiting_tap', Array.isArray(options) ? options.join(' / ') : String(options));
    },
    onDidRequestReaderDisplayMessage: (message) => {
      go('reading_card', String(message));
    },
    onDidChangeOfflineStatus: (status) => {
      if (status.sdk.networkStatus === 'offline') {
        go('offline', 'Reader reports offline');
      }
    },
  });

  const ensurePermissions = useCallback(async (): Promise<boolean> => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      go('permissions_needed', 'Location permission was denied.');
      return false;
    }
    return true;
  }, [go]);

  const connectTapReader = useCallback(async () => {
    if (connectingRef.current) return;
    connectingRef.current = true;
    try {
      const net = await Network.getNetworkStateAsync();
      const soft = checkSoftEligibility({
        online: Boolean(net.isConnected && net.isInternetReachable !== false),
        androidApiLevel: Platform.OS === 'android' ? Number(Platform.Version) : null,
      });
      if (!soft.ok) {
        go(soft.state, soft.reason);
        return;
      }

      const allowed = await ensurePermissions();
      if (!allowed) return;

      go('initializing_sdk');
      const init = await initialize();
      if (init.error) {
        go(
          'error',
          init.error.message ??
            'Terminal SDK failed to start. Use a development build (not Expo Go).',
        );
        return;
      }

      const locId = locationId ?? (await ensureTerminalLocation());
      setLocationId(locId);

      go('discovering_reader', simulated ? 'Using simulated reader' : undefined);
      go('connecting_reader');
      const connected = await easyConnect({
        discoveryMethod: 'tapToPay',
        simulated,
        locationId: locId,
        autoReconnectOnUnexpectedDisconnect: true,
        merchantDisplayName: 'Namora',
      });
      if (connected.error) {
        go('error', connected.error.message);
        return;
      }
      go('reader_ready');
      go('awaiting_amount');
    } catch (err) {
      go('error', err instanceof Error ? err.message : 'Connect failed');
    } finally {
      connectingRef.current = false;
    }
  }, [easyConnect, ensurePermissions, go, initialize, locationId, simulated]);

  useEffect(() => {
    void (async () => {
      try {
        const SecureStore = await import('expo-secure-store');
        const seen = await SecureStore.getItemAsync(HOW_TO_TAP_KEY);
        if (!seen) {
          await SecureStore.setItemAsync(HOW_TO_TAP_KEY, '1');
          router.push('/(app)/tap/how-to-tap');
        }
      } catch {
        // ignore storage errors
      }
      await connectTapReader();
    })();
  }, []);

  useEffect(() => {
    const onAppState = (next: AppStateStatus) => {
      if (next === 'active' && !connectedReader && state !== 'initializing_sdk') {
        void connectTapReader();
      }
    };
    const sub = AppState.addEventListener('change', onAppState);
    return () => sub.remove();
  }, [connectTapReader, connectedReader, state]);

  async function takePayment() {
    try {
      const amountMinor = Math.round(Number(amount) * 100);
      if (!Number.isFinite(amountMinor) || amountMinor < 100) {
        go('error', 'Enter at least $1.00');
        return;
      }
      const locId = locationId ?? (await ensureTerminalLocation());
      setLocationId(locId);

      go('creating_payment_intent');
      const created = await createTerminalPaymentIntent({
        amountMinor,
        locationId: locId,
      });

      if (!getSupabase() || created.clientSecret.startsWith('pi_demo_')) {
        go(
          'awaiting_tap',
          'Demo mode — configure Supabase and a development build for live taps.',
        );
        go('processing');
        go('succeeded', `Demo payment ${created.providerPaymentId}`);
        return;
      }

      go('awaiting_tap');
      const retrieved = await retrievePaymentIntent(created.clientSecret);
      if (retrieved.error || !retrieved.paymentIntent) {
        go('error', retrieved.error?.message ?? 'Could not load payment');
        return;
      }

      go('reading_card');
      const collected = await collectPaymentMethod({
        paymentIntent: retrieved.paymentIntent,
      });
      if (collected.error || !collected.paymentIntent) {
        const msg = collected.error?.message ?? 'Collection failed';
        if (/cancel/i.test(msg)) go('canceled', msg);
        else if (/declin/i.test(msg)) go('declined', msg);
        else go('retry_other_method', msg);
        return;
      }

      go('processing');
      const confirmed = await confirmPaymentIntent({
        paymentIntent: collected.paymentIntent,
      });
      if (confirmed.error || !confirmed.paymentIntent) {
        const msg = confirmed.error?.message ?? 'Confirm failed';
        if (/declin/i.test(msg)) go('declined', msg);
        else if (/pin/i.test(msg)) go('requires_pin', msg);
        else go('error', msg);
        return;
      }

      const status = confirmed.paymentIntent.status;
      if (status === 'succeeded' || status === 'requiresCapture') {
        go('succeeded', `Payment ${confirmed.paymentIntent.id}`);
      } else if (status === 'requiresPaymentMethod') {
        go('declined', 'Card was declined — try another card or send a link.');
      } else {
        go('processing', `Status: ${String(status)}. Waiting for payment partner confirmation.`);
      }
    } catch (err) {
      go('error', err instanceof Error ? err.message : 'Payment failed');
    }
  }

  async function cancelTap() {
    try {
      await cancelCollectPaymentMethod();
    } catch {
      // ignore
    }
    go('canceled');
  }

  async function reset() {
    setDetail(undefined);
    setUpdateWarning(null);
    stateRef.current = 'idle';
    setState('idle');
    try {
      await disconnectReader();
    } catch {
      // ignore
    }
    await connectTapReader();
  }

  const canEnterAmount =
    state === 'awaiting_amount' ||
    state === 'reader_ready' ||
    state === 'declined' ||
    state === 'retry_other_method' ||
    state === 'canceled' ||
    state === 'succeeded';

  return (
    <Screen>
      <Title>{tapStateTitle(state)}</Title>
      <Muted>{tapStateBody(state, detail)}</Muted>
      {iosNote ? <Muted>{iosNote}</Muted> : null}
      {updateWarning ? <Muted>{updateWarning}</Muted> : null}
      {simulated ? <Muted>Simulated reader mode (development / iOS flag).</Muted> : null}

      {canEnterAmount ? (
        <View style={{ gap: 12 }}>
          <Field
            label="Amount (AUD)"
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={setAmount}
          />
          <Button label="Take tap payment" onPress={() => void takePayment()} />
        </View>
      ) : null}

      {state === 'awaiting_tap' ||
      state === 'reading_card' ||
      state === 'processing' ||
      state === 'pin_entry' ||
      state === 'requires_pin' ? (
        <Button label="Cancel" secondary onPress={() => void cancelTap()} />
      ) : null}

      {state === 'permissions_needed' ? (
        <Button label="Grant location" onPress={() => void connectTapReader()} />
      ) : null}

      {state === 'unsupported_device' ||
      state === 'declined' ||
      state === 'retry_other_method' ||
      state === 'offline' ? (
        <Button
          label="Create payment link instead"
          secondary
          onPress={() => router.push('/(app)/request')}
        />
      ) : null}

      {state === 'onboarding_incomplete' ? (
        <Button label="Verify business" onPress={() => router.push('/(app)/onboarding')} />
      ) : null}

      {state === 'error' ||
      state === 'canceled' ||
      state === 'succeeded' ||
      state === 'update_required' ? (
        <Button label="Reset" secondary onPress={() => void reset()} />
      ) : null}

      <Button label="How to tap" secondary onPress={() => router.push('/(app)/tap/how-to-tap')} />
      <Muted>
        Final payment status comes from our payment partner webhook. Payments processed by our
        licensed payment partner.
      </Muted>
    </Screen>
  );
}
