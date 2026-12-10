// Shared helper — aman di server dan client. Di server kembalikan null
// (api client akan terima token lewat opts.token). Di client baca document.cookie.

export const COOKIE_NAME = process.env.NEXT_PUBLIC_SESSION_COOKIE ?? 'vibr_admin_token';

export function getTokenFromDocument(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_NAME}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export function setTokenCookie(token: string, maxAgeSec = 604800) {
  if (typeof document === 'undefined') return;
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(token)}; path=/; samesite=lax; max-age=${maxAgeSec}`;
}

export function clearTokenCookie() {
  if (typeof document === 'undefined') return;
  document.cookie = `${COOKIE_NAME}=; path=/; max-age=0`;
}
