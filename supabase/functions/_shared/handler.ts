import { handleOptions } from './cors.ts';
import { errorResponse, jsonResponse, requestIdOf } from './errors.ts';
import { log } from './logger.ts';

export type EdgeHandler = (req: Request, requestId: string) => Promise<Response>;

export function serveFunction(name: string, handler: EdgeHandler): void {
  Deno.serve(async (req) => {
    const preflight = handleOptions(req);
    if (preflight) return preflight;

    const requestId = requestIdOf(req);
    try {
      return await handler(req, requestId);
    } catch (e) {
      const status = (e as { status?: number }).status ?? 500;
      const code = (e as { code?: string }).code ?? 'internal_error';
      const message =
        status >= 500
          ? 'Something went wrong. Please try again.'
          : (e as Error).message || 'Request failed';
      log('error', `${name} failed`, { requestId, code, status });
      return errorResponse(req, status, code, message, requestId);
    }
  });
}

export { jsonResponse, errorResponse };
