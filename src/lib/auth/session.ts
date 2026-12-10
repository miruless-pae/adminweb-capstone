// SERVER-ONLY. Jangan import dari client component / client module.
// `next/headers` sendiri akan melempar error kalau dipanggil di client, jadi
// itu sudah jadi guard. Untuk ambil token di client, baca document.cookie via
// helper di lib/auth/cookie.ts.

import { cookies } from 'next/headers';
import { decodeJwt } from 'jose';
import type { SessionUser } from '@/types/admin';
import { UserRole } from '@/types/admin';

const COOKIE_NAME = process.env.NEXT_PUBLIC_SESSION_COOKIE ?? 'vibr_admin_token';

export async function getTokenServer(): Promise<string | null> {
  const store = await cookies();
  return store.get(COOKIE_NAME)?.value ?? null;
}

export async function getSession(): Promise<SessionUser | null> {
  const token = await getTokenServer();
  if (!token) return null;
  try {
    const payload = decodeJwt(token) as { sub?: string; email?: string; role?: UserRole };
    if (!payload.sub || !payload.email) return null;
    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role ?? UserRole.USER,
      name: payload.email.split('@')[0],
      avatarUrl: null,
      status: 'active' as unknown as SessionUser['status'],
    };
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== UserRole.ADMIN) {
    const { redirect } = await import('next/navigation');
    redirect('/login');
  }
  return session!;
}
