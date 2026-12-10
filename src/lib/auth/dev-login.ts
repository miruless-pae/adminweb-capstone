// Dummy JWT untuk dev — SKIP backend, langsung masuk sebagai admin.
// Middleware pakai jose decodeJwt() yang cuma decode (tidak verify signature),
// jadi signature bebas apa saja.
//
// JANGAN pakai di production — matikan dengan env:
//   NEXT_PUBLIC_DEV_LOGIN=false

import { UserRole } from '@/types/admin';

export const DEV_LOGIN_ENABLED =
  process.env.NEXT_PUBLIC_DEV_LOGIN !== 'false' && process.env.NODE_ENV !== 'production';

function base64urlEncode(obj: unknown): string {
  const json = JSON.stringify(obj);
  // btoa hanya untuk ASCII — JSON kita aman
  return btoa(json).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function createDevToken(opts?: { email?: string; name?: string; role?: UserRole; ttlSec?: number }) {
  const now = Math.floor(Date.now() / 1000);
  const ttl = opts?.ttlSec ?? 7 * 24 * 3600;
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    sub: 'dev-admin-00000000-0000-0000-0000-000000000000',
    email: opts?.email ?? 'admin@vibr.app',
    name: opts?.name ?? 'Dev Admin',
    role: opts?.role ?? UserRole.ADMIN,
    iat: now,
    exp: now + ttl,
    dev: true,
  };
  return `${base64urlEncode(header)}.${base64urlEncode(payload)}.dev-signature-not-verified`;
}
