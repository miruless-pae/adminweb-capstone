// Fetch wrapper — handle base URL, token, dan response envelope backend
// ({ success, statusCode, data } | { success:false, errors:[] }).
// Safe untuk server & client component. Di server component yang butuh auth,
// panggil pakai opts.token eksplisit (ambil dari getTokenServer()).

import { getTokenFromDocument } from '@/lib/auth/cookie';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? '/api/backend';

export class ApiError extends Error {
  constructor(public status: number, message: string, public errors?: string[]) {
    super(message);
  }
}

type Options = Omit<RequestInit, 'body'> & { body?: unknown; token?: string | null };

export async function apiFetch<T = unknown>(path: string, opts: Options = {}): Promise<T> {
  // opts.token lebih tinggi prioritas (biar server component bisa inject).
  // Kalau tidak di-pass, coba baca document.cookie (client only).
  const token = opts.token !== undefined ? opts.token : getTokenFromDocument();

  const headers = new Headers(opts.headers);
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    cache: 'no-store',
  });

  const json = await res.json().catch(() => ({ success: false, message: 'Invalid JSON' }));

  if (!res.ok || json.success === false) {
    throw new ApiError(
      res.status,
      json.message ?? `HTTP ${res.status}`,
      json.errors,
    );
  }
  return json.data as T;
}

export const api = {
  get:   <T = unknown>(p: string, o: Options = {}) => apiFetch<T>(p, { ...o, method: 'GET' }),
  post:  <T = unknown>(p: string, body?: unknown, o: Options = {}) => apiFetch<T>(p, { ...o, method: 'POST', body }),
  patch: <T = unknown>(p: string, body?: unknown, o: Options = {}) => apiFetch<T>(p, { ...o, method: 'PATCH', body }),
  put:   <T = unknown>(p: string, body?: unknown, o: Options = {}) => apiFetch<T>(p, { ...o, method: 'PUT', body }),
  del:   <T = unknown>(p: string, o: Options = {}) => apiFetch<T>(p, { ...o, method: 'DELETE' }),
};
