import { NextResponse, type NextRequest } from 'next/server';
import { decodeJwt } from 'jose';
import { UserRole } from '@/types/admin';

const COOKIE_NAME = process.env.NEXT_PUBLIC_SESSION_COOKIE ?? 'vibr_admin_token';

// Route yang bisa diakses tanpa login
const PUBLIC_PATHS = ['/login', '/session-expired', '/api/backend/auth/login', '/api/backend/health'];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  try {
    const payload = decodeJwt(token) as { role?: UserRole };
    if (payload.role !== UserRole.ADMIN) {
      const url = req.nextUrl.clone();
      url.pathname = '/login';
      url.searchParams.set('error', 'forbidden');
      return NextResponse.redirect(url);
    }
  } catch {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Matcher: semua route KECUALI assets statis dan halaman auth
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|vibr-|login|session-expired).*)'],
};
