import type { NextConfig } from 'next';

const stripeJs = 'https://js.stripe.com';
const stripeApi = 'https://api.stripe.com';
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin
  : 'https://*.supabase.co';

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${stripeJs}`,
  `frame-src 'self' ${stripeJs} https://hooks.stripe.com`,
  `connect-src 'self' ${stripeApi} ${stripeJs} ${supabaseHost} https://*.supabase.co`,
  "img-src 'self' data: blob:",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const nextConfig: NextConfig = {
  transpilePackages: ['@namora/config', '@namora/core', '@namora/db'],
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
