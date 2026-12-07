import { callFunction, getSupabase } from '@/src/lib/supabase';

export async function fetchConnectionTokenSecret(): Promise<string> {
  const supabase = getSupabase();
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  if (!session) {
    throw new Error('Sign in required for Terminal connection token');
  }
  const data = await callFunction<{ secret: string }>('terminal-connection-token', {
    method: 'POST',
    accessToken: session.access_token,
    body: JSON.stringify({}),
  });
  if (!data.secret) throw new Error('Missing connection token secret');
  return data.secret;
}

export async function ensureTerminalLocation(): Promise<string> {
  const supabase = getSupabase();
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  if (!session) {
    // Demo location id for local UI without backend
    return 'tml_simulated_demo';
  }
  const data = await callFunction<{ locationId: string }>('terminal-location', {
    method: 'POST',
    accessToken: session.access_token,
    body: JSON.stringify({
      displayName: 'Namora storefront',
      address: {
        line1: '1 Example St',
        city: 'Melbourne',
        state: 'VIC',
        postalCode: '3000',
        country: 'AU',
      },
    }),
  });
  return data.locationId;
}

export async function createTerminalPaymentIntent(input: {
  amountMinor: number;
  locationId: string;
  description?: string;
}): Promise<{ clientSecret: string; paymentId?: string; providerPaymentId: string }> {
  const supabase = getSupabase();
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  if (!session) {
    return {
      clientSecret: `pi_demo_secret_${Date.now()}`,
      providerPaymentId: `pi_demo_${Date.now()}`,
      paymentId: `pay_demo_${Date.now()}`,
    };
  }
  return callFunction('terminal-payment-intent', {
    method: 'POST',
    accessToken: session.access_token,
    body: JSON.stringify({
      amountMinor: input.amountMinor,
      currency: 'AUD',
      locationId: input.locationId,
      description: input.description,
    }),
  });
}
