'use client';
import { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, LogOut, User as UserIcon, Settings as SettingsIcon } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { clearTokenCookie } from '@/lib/auth/cookie';

function titleFromPath(path: string) {
  const parts = path.split('/').filter(Boolean);
  if (parts.length === 0) return 'Dashboard';
  return parts[parts.length - 1]
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function TopBar({ email }: { email: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const isSettings = pathname.startsWith('/settings');
  const crumbs = isSettings
    ? ['Workspace', 'Settings', titleFromPath(pathname)]
    : ['Workspace', titleFromPath(pathname)];

  const signOut = () => {
    clearTokenCookie();
    toast.success('Signed out');
    router.push('/login');
  };

  const displayName = email.split('@')[0] === 'admin' ? 'Admin' : email.split('@')[0];

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-10 shrink-0">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        {crumbs.map((c, i) => (
          <span key={i} className="flex items-center gap-2">
            {i > 0 && <span className="text-gray-300">/</span>}
            <span className={i === crumbs.length - 1 ? 'text-gray-900 font-medium' : ''}>{c}</span>
          </span>
        ))}
      </div>
      <div className="flex items-center gap-6">
        <div className="text-sm text-gray-500">
          {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
        </div>

        <div className="relative" ref={ref}>
          <button
            onClick={() => setOpen((s) => !s)}
            className="flex items-center gap-2 text-sm text-gray-700 hover:text-gray-900"
          >
            <span className="w-7 h-7 rounded-full bg-indigo-500 text-white grid place-items-center text-xs font-semibold">
              {displayName.slice(0, 2).toUpperCase()}
            </span>
            <span>{displayName}</span>
            <ChevronDown className={`w-4 h-4 transition ${open ? 'rotate-180' : ''}`} />
          </button>

          {open && (
            <div className="absolute right-0 top-full mt-2 w-60 bg-white border border-gray-200 rounded-xl shadow-lg py-1 z-50">
              <div className="px-4 py-3 border-b border-gray-100">
                <div className="text-sm font-semibold">{displayName}</div>
                <div className="text-xs text-gray-500 truncate">{email}</div>
              </div>
              <Link href="/settings/access-control" onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                <UserIcon className="w-4 h-4" /> Profile & access
              </Link>
              <Link href="/settings/system" onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                <SettingsIcon className="w-4 h-4" /> System settings
              </Link>
              <div className="border-t border-gray-100 my-1" />
              <button onClick={signOut}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 text-left">
                <LogOut className="w-4 h-4" /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
