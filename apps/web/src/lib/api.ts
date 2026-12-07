export function functionsBase(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
  if (url && !url.includes('YOUR-PROJECT')) {
    return `${url}/functions/v1`;
  }
  return 'http://127.0.0.1:54321/functions/v1';
}

export async function callFunction<T>(
  name: string,
  init: RequestInit & { token?: string } = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  if (init.token) headers.set('Authorization', `Bearer ${init.token}`);
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (anon) headers.set('apikey', anon);

  const res = await fetch(`${functionsBase()}/${name}`, {
    ...init,
    headers,
  });
  const data = (await res.json()) as T & { error?: { message?: string } };
  if (!res.ok) {
    throw new Error(data.error?.message ?? `Request failed (${res.status})`);
  }
  return data;
}
