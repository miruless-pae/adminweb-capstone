'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid, Users, Layers, FileText, Share2, Sparkles, MessageSquare,
  BarChart3, History, Sparkle, Zap, Shield, Bell, Settings, Lock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { VibrLogo } from '@/components/brand/VibrLogo';

type Item = { label: string; href: string; icon: React.ComponentType<{ className?: string }> };

const MONITORING: Item[] = [
  { label: 'Users',               href: '/users',             icon: Users },
  { label: 'Brands',              href: '/brands',            icon: Layers },
  { label: 'Posts',               href: '/posts',             icon: FileText },
  { label: 'Social Accounts',     href: '/social-accounts',   icon: Share2 },
  { label: 'AI Jobs',             href: '/ai-jobs',           icon: Sparkles },
  { label: 'Comments Moderation', href: '/comments',          icon: MessageSquare },
  { label: 'Analytics',           href: '/analytics',         icon: BarChart3 },
  { label: 'Activity Logs',       href: '/activity-logs',     icon: History },
];

const SETTINGS: Item[] = [
  { label: 'AI Models',       href: '/settings/ai-models',       icon: Sparkle },
  { label: 'Platform APIs',   href: '/settings/platform-apis',   icon: Zap },
  { label: 'Content Policy',  href: '/settings/content-policy',  icon: Shield },
  { label: 'Notifications',   href: '/settings/notifications',   icon: Bell },
  { label: 'Access Control',  href: '/settings/access-control',  icon: Lock },
  { label: 'System',          href: '/settings/system',          icon: Settings },
];

function NavItem({ item, active }: { item: Item; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] transition',
        active
          ? 'bg-indigo-600 text-white font-semibold shadow-sm'
          : 'text-gray-400 hover:bg-white/5 hover:text-gray-100',
      )}
    >
      <Icon className="w-5 h-5 shrink-0" />
      {item.label}
    </Link>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 mt-6 mb-2 px-3">
      {children}
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-[260px] shrink-0 bg-[#0A0E1A] text-gray-100 flex flex-col px-4 py-6 sticky top-0 h-screen overflow-y-auto">
      {/* Logo */}
      <div className="px-2 mb-2">
        <VibrLogo variant="wordmark" className="h-8 w-auto" priority />
        <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-500 mt-3">
          Admin Workspace
        </div>
      </div>

      <div className="mt-6">
        <NavItem
          item={{ label: 'Dashboard', href: '/dashboard', icon: LayoutGrid }}
          active={pathname === '/dashboard' || pathname === '/'}
        />
      </div>

      <SectionHeader>Monitoring</SectionHeader>
      <nav className="flex flex-col gap-1">
        {MONITORING.map((i) => (
          <NavItem key={i.href} item={i} active={pathname.startsWith(i.href)} />
        ))}
      </nav>

      <SectionHeader>Settings</SectionHeader>
      <nav className="flex flex-col gap-1">
        {SETTINGS.map((i) => (
          <NavItem key={i.href} item={i} active={pathname.startsWith(i.href)} />
        ))}
      </nav>

      {/* Footer */}
      <div className="mt-auto pt-6 border-t border-white/5">
        <div className="px-2 text-sm font-semibold">Admin Workspace</div>
        <div className="px-2 text-[11px] text-gray-500 mt-0.5">
          Super administrator · Settings
        </div>
      </div>
    </aside>
  );
}
