import { Redirect } from 'expo-router';

/** Default entry — auth gate refined when Supabase session is available. */
export default function Index() {
  return <Redirect href="/(auth)/login" />;
}
