export type Messages = {
  appName: string;
  signIn: string;
  createAccount: string;
  email: string;
  password: string;
  businessName: string;
  home: string;
  requestPayment: string;
  amount: string;
  description: string;
  createLink: string;
  copyLink: string;
  shareWhatsApp: string;
  shareSms: string;
  transactions: string;
  payouts: string;
  settings: string;
  onboarding: string;
  payoutsNote: string;
  partnerFooter: string;
  tapToPay: string;
  tapToPayComing: string;
};

export const en: Messages = {
  appName: 'Namora',
  signIn: 'Sign in',
  createAccount: 'Create account',
  email: 'Email',
  password: 'Password',
  businessName: 'Business name',
  home: 'Home',
  requestPayment: 'Request payment',
  amount: 'Amount',
  description: 'Description',
  createLink: 'Create payment link',
  copyLink: 'Copy link',
  shareWhatsApp: 'Share via WhatsApp',
  shareSms: 'Share via SMS',
  transactions: 'Transactions',
  payouts: 'Payouts',
  settings: 'Settings',
  onboarding: 'Verify business',
  payoutsNote:
    'Balances are held by our payment partner and paid to your bank on their schedule.',
  partnerFooter: 'Payments processed by our licensed payment partner.',
  tapToPay: 'Tap to Pay',
  tapToPayComing: 'Use a development build (not Expo Go) for Tap to Pay.',
};
