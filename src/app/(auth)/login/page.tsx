'use client';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Eye, EyeOff, Mail, Lock, Loader2, ShieldCheck, Sparkles, BarChart3,
  Users, Layers, AlertTriangle,
} from 'lucide-react';
import { authApi } from '@/lib/api/auth';
import { UserRole } from '@/types/admin';
import { setTokenCookie } from '@/lib/auth/cookie';
import { VibrLogo } from '@/components/brand/VibrLogo';

// useSearchParams butuh Suspense supaya halaman bisa di-prerender saat build.
export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);

  const login = useMutation({
    mutationFn: () => authApi.login(email, password),
    onSuccess: (res) => {
      if (res.user.role !== UserRole.ADMIN) {
        toast.error('Akun ini bukan admin.');
        return;
      }
      setTokenCookie(res.accessToken, remember ? 604800 : 86400);
      toast.success(`Selamat datang, ${res.user.name}`);
      router.push('/dashboard');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-gray-50">
      {/* ===== HERO SIDE (left) ===== */}
      <div className="hidden lg:flex relative bg-gradient-to-br from-[#0A0E1A] via-[#111827] to-[#1E1B4B] text-white overflow-hidden">
        {/* Decorative shapes */}
        <div className="absolute -top-40 -left-32 w-[520px] h-[520px] rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="absolute top-1/3 -right-20 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute bottom-12 -left-24 w-80 h-80 rounded-full bg-indigo-800/40 blur-2xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.15),transparent_50%)]" />

        {/* Inner container: center horizontally in panel */}
        <div className="relative z-10 flex flex-col justify-between w-full max-w-xl mx-auto px-10 py-12">
          {/* Top: logo */}
          <div className="flex items-center justify-between">
            <VibrLogo variant="wordmark" className="h-9 w-auto" priority />
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              System healthy
            </div>
          </div>

          {/* Middle: headline */}
          <div className="py-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 backdrop-blur border border-white/10 text-xs text-gray-200 mb-6">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Admin workspace · JWT secured
            </div>
            <h1 className="text-[42px] leading-[1.1] font-bold tracking-tight">
              Kelola platform <span className="text-indigo-400">VIBR</span><br />
              dari satu dashboard.
            </h1>
            <p className="text-gray-400 mt-5 text-sm leading-relaxed max-w-md">
              Monitor user, brand, posting, komentar, dan AI jobs lintas Instagram, Facebook, dan Threads — plus atur model AI, feature flag, dan konfigurasi sistem.
            </p>

            {/* Feature pills */}
            <div className="mt-8 grid grid-cols-2 gap-3">
              <FeaturePill icon={Users}    label="Monitoring 7 modul" />
              <FeaturePill icon={Sparkles} label="AI models & cost cap" />
              <FeaturePill icon={Layers}   label="Multi-platform API" />
              <FeaturePill icon={BarChart3} label="Analytics real-time" />
            </div>
          </div>

          {/* Bottom: mini dashboard preview */}
          <div className="bg-white/95 backdrop-blur-sm text-gray-900 rounded-2xl p-5 shadow-2xl border border-white/20">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-50 rounded-xl grid place-items-center">
                  <VibrLogo variant="mark" className="h-6 w-auto" />
                </div>
                <div>
                  <div className="font-bold leading-tight text-sm">Admin Dashboard</div>
                  <div className="text-xs text-gray-500">Live · VIBR Platform</div>
                </div>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold">LIVE</span>
            </div>
            <div className="grid grid-cols-3 gap-2 mb-3">
              <MiniStat label="Users"  value="42"  color="text-indigo-600" />
              <MiniStat label="Brands" value="26"  color="text-emerald-600" />
              <MiniStat label="Posts"  value="38"  color="text-gray-900" />
            </div>
            <div className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-xs font-semibold">sdxl · 97% success</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">Healthy</span>
            </div>
          </div>
        </div>
      </div>

      {/* ===== FORM SIDE (right) ===== */}
      <div className="flex items-center justify-center p-6 lg:p-10 bg-white">
        <form
          onSubmit={(e) => { e.preventDefault(); login.mutate(); }}
          className="w-full max-w-[400px]"
        >
          {/* Logo + heading */}
          <div className="text-center mb-8">
            <div className="inline-grid place-items-center mb-5">
              <VibrLogo variant="mark" className="h-14 w-auto" priority />
            </div>
            <h2 className="text-[26px] font-bold text-gray-900">Admin Sign In</h2>
            <p className="text-sm text-gray-500 mt-2">
              Masuk ke VIBR admin workspace
            </p>
          </div>

          {/* Error banner */}
          {search.get('error') === 'forbidden' && (
            <div className="mb-5 p-3 rounded-lg bg-rose-50 border border-rose-100 text-rose-700 text-sm flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>Akun kamu tidak punya akses admin workspace.</span>
            </div>
          )}

          {/* Email */}
          <label className="block mb-4">
            <span className="block text-sm font-medium text-gray-700 mb-1.5">Email</span>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                placeholder="Masukkan email"
                className="w-full h-12 pl-10 pr-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none transition"
              />
            </div>
          </label>

          {/* Password */}
          <label className="block mb-4">
            <span className="block text-sm font-medium text-gray-700 mb-1.5">Password</span>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                placeholder="••••••••"
                className="w-full h-12 pl-10 pr-10 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none transition"
              />
              <button type="button" onClick={() => setShow((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1">
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>

          {/* Remember + Forgot */}
          <div className="flex items-center justify-between mb-6">
            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              Remember me
            </label>
            <a className="text-sm font-semibold text-indigo-600 hover:underline cursor-pointer">
              Forgot password?
            </a>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={login.isPending}
            className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold rounded-xl transition inline-flex items-center justify-center gap-2 shadow-sm shadow-indigo-500/20"
          >
            {login.isPending ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Signing in…</>
            ) : (
              <>Sign in</>
            )}
          </button>

          <p className="text-center text-xs text-gray-400 mt-8">
            Protected by VIBR security · <span className="font-mono">v0.1.0</span>
          </p>
        </form>
      </div>
    </div>
  );
}

function FeaturePill({ icon: Icon, label }: { icon: React.ComponentType<{ className?: string }>; label: string }) {
  return (
    <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/5 backdrop-blur border border-white/10">
      <div className="w-7 h-7 rounded-lg bg-indigo-500/20 grid place-items-center shrink-0">
        <Icon className="w-3.5 h-3.5 text-indigo-300" />
      </div>
      <span className="text-xs text-gray-200 font-medium">{label}</span>
    </div>
  );
}

function MiniStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-gray-50 rounded-lg px-2.5 py-2">
      <div className="text-[10px] text-gray-500 uppercase tracking-wide">{label}</div>
      <div className={`font-bold text-lg ${color}`}>{value}</div>
    </div>
  );
}
