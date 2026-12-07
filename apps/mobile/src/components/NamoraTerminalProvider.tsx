import { type ReactElement, useCallback } from 'react';
import { StripeTerminalProvider } from '@stripe/stripe-terminal-react-native';
import { fetchConnectionTokenSecret } from '@/src/lib/tap-to-pay/api';

/**
 * Must wrap any component that calls `useStripeTerminal`.
 * Do not call hooks from the same component that renders this provider.
 */
export function NamoraTerminalProvider({ children }: { children: ReactElement | ReactElement[] }) {
  const tokenProvider = useCallback(async () => {
    try {
      return await fetchConnectionTokenSecret();
    } catch (err) {
      // SDK does not auto-retry CONNECTION_TOKEN_PROVIDER_ERROR — surface clearly.
      const message = err instanceof Error ? err.message : 'Token provider failed';
      throw new Error(`CONNECTION_TOKEN_PROVIDER_ERROR: ${message}`);
    }
  }, []);

  return (
    <StripeTerminalProvider
      logLevel="verbose"
      localeConfig={{ type: 'cardLanguagePreferenceIfAvailable' }}
      tokenProvider={tokenProvider}
    >
      {children}
    </StripeTerminalProvider>
  );
}
