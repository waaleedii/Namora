import { serveFunction, jsonResponse } from '../_shared/handler.ts';

serveFunction('health', async (req, requestId) => {
  return jsonResponse(
    {
      ok: true,
      service: 'namora',
      version: '0.1.0',
      requestId,
      time: new Date().toISOString(),
      // No secrets echoed.
      stripeConfigured: Boolean(Deno.env.get('STRIPE_SECRET_KEY')?.startsWith('sk_test_')),
    },
    200,
    req,
  );
});
