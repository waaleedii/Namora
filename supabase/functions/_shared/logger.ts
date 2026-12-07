export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

function levelEnabled(level: LogLevel): boolean {
  const configured = (Deno.env.get('LOG_LEVEL') ?? 'info').toLowerCase();
  const order: LogLevel[] = ['debug', 'info', 'warn', 'error'];
  return order.indexOf(level) >= order.indexOf(configured as LogLevel);
}

/** Structured logs — never pass secrets, PAN, or full tokens. */
export function log(level: LogLevel, message: string, fields: Record<string, unknown> = {}): void {
  if (!levelEnabled(level)) return;
  const line = JSON.stringify({
    level,
    message,
    at: new Date().toISOString(),
    ...fields,
  });
  if (level === 'error') console.error(line);
  else console.log(line);
}
