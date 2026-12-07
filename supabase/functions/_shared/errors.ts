import { corsHeaders } from './cors.ts';

export type ApiErrorBody = {
  error: { code: string; message: string; requestId: string };
};

export function jsonResponse(
  body: unknown,
  status: number,
  req: Request,
  extraHeaders: HeadersInit = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(req.headers.get('origin')),
      ...extraHeaders,
    },
  });
}

export function errorResponse(
  req: Request,
  status: number,
  code: string,
  message: string,
  requestId: string,
  extraHeaders: HeadersInit = {},
): Response {
  const body: ApiErrorBody = { error: { code, message, requestId } };
  return jsonResponse(body, status, req, extraHeaders);
}

export function requestIdOf(req: Request): string {
  return req.headers.get('x-request-id') ?? crypto.randomUUID();
}
