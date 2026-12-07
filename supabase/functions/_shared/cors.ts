const DEFAULT_ALLOW = ['http://127.0.0.1:3000', 'http://localhost:3000', 'https://app.example.com'];

export function corsHeaders(origin: string | null): HeadersInit {
  const allow = (Deno.env.get('CORS_ALLOW_ORIGINS') ?? DEFAULT_ALLOW.join(','))
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const matched = origin && allow.includes(origin) ? origin : (allow[0] ?? '*');
  return {
    'Access-Control-Allow-Origin': matched,
    'Access-Control-Allow-Headers':
      'authorization, x-client-info, apikey, content-type, stripe-signature, x-request-id',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    Vary: 'Origin',
  };
}

export function handleOptions(req: Request): Response | null {
  if (req.method !== 'OPTIONS') return null;
  return new Response(null, {
    status: 204,
    headers: corsHeaders(req.headers.get('origin')),
  });
}
