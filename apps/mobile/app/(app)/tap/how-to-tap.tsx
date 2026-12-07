import { router } from 'expo-router';
import { Button, Muted, Screen, Title } from '@/src/components/ui';

/**
 * In-app “How to Tap” education. Apple may require ProximityReaderDiscovery
 * overlay on supported iOS once the entitlement exists; until then this screen
 * satisfies the product education gate for first use.
 */
export default function HowToTapScreen() {
  return (
    <Screen>
      <Title>How to take a tap</Title>
      <Muted>
        Ask the customer to hold their contactless card or phone near the top of
        your phone. Keep phones still until you see a success or decline message.
      </Muted>
      <Muted>
        Wallets (Apple Pay, Google Pay, Samsung Pay) usually don’t need a PIN.
        Some cards may ask the customer to enter a PIN on this phone.
      </Muted>
      <Muted>
        If a tap fails, try another card or send a payment link from Request
        payment.
      </Muted>
      <Button label="Got it — continue" onPress={() => router.back()} />
    </Screen>
  );
}
