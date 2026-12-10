'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AlertTriangle } from 'lucide-react';
import { authApi } from '@/lib/api/auth';
import { setTokenCookie, clearTokenCookie } from '@/lib/auth/cookie';
import { VibrLogo } from '@/components/brand/VibrLogo';

export default function SessionExpiredPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');

  // Simulasi profile admin — di production ambil dari session storage sebelum expired
  const email = typeof window !== 'undefined'
    ? localStorage.getItem('last_admin_email') ?? 'admin@vibr.app'
    : 'admin@vibr.app';
  const name = email.split('@')[0].replace(/^./, (c) => c.toUpperCase());
  const initials = name.slice(0, 2).toUpperCase();

  const relogin = useMutation({
    mutationFn: () => authApi.login(email, password),
    onSuccess: (res) => {
      setTokenCookie(res.accessToken);
      toast.success('Welcome back!');
      router.push('/dashboard');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      <div className="hidden lg:flex relative bg-[#0A0E1A] text-white p-12 flex-col justify-between overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-indigo-900/60" />
        <div className="relative z-10">
          <VibrLogo variant="wordmark" className="h-9 w-auto" priority />
        </div>
        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-bold leading-tight">
            Workspace where brands<br />and content live together.
          </h1>
        </div>
        <div className="relative z-10" />
      </div>

      <div className="flex items-center justify-center p-8 bg-white">
        <form
          onSubmit={(e) => { e.preventDefault(); relogin.mutate(); }}
          className="w-full max-w-[420px]"
        >
          <div className="w-14 h-14 bg-amber-50 rounded-xl grid place-items-center mb-6">
            <AlertTriangle className="w-7 h-7 text-amber-500" />
          </div>

          <h2 className="text-3xl font-bold">Session expired</h2>
          <p className="text-sm text-gray-500 mt-2 mb-6">
            For your security, you&apos;ve been signed out after 2 hours of inactivity.
            Sign in again to continue.
          </p>

          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl mb-6">
            <div className="w-10 h-10 bg-indigo-500 text-white rounded-full grid place-items-center font-semibold text-sm">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm">{name}</div>
              <div className="text-xs text-gray-500 truncate">
                {email} · Super administrator
              </div>
            </div>
          </div>

          <label className="block text-sm font-medium mb-1.5">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="* Enter password to continue"
            className="w-full h-11 px-3 border border-gray-200 rounded-lg text-sm mb-5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />

          <button
            type="submit"
            disabled={relogin.isPending}
            className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold rounded-lg transition mb-3"
          >
            {relogin.isPending ? 'Signing in…' : `Continue as ${name}`}
          </button>

          <button
            type="button"
            onClick={() => { clearTokenCookie(); router.push('/login'); }}
            className="w-full h-11 border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-50"
          >
            Sign in as a different user
          </button>
        </form>
      </div>
    </div>
  );
}
