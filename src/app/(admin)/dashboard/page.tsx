'use client';
import { Users, Layers, FileText, Sparkles, History, Loader2, MessageSquare, Link2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { StatusPill } from '@/components/admin/ListControls';
import { adminDashboard, adminUsers, adminSocialAccounts } from '@/lib/api/admin/monitoring';
import { ApiError } from '@/lib/api/client';
import { Platform } from '@/types/admin';

export default function DashboardPage() {
  const dashboardQ = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: adminDashboard.get,
  });
  const usersQ = useQuery({
    queryKey: ['admin', 'users', 'recent'],
    queryFn: () => adminUsers.list({ limit: 5 }),
  });
  const socialQ = useQuery({
    queryKey: ['admin', 'social-accounts', 'all'],
    queryFn: () => adminSocialAccounts.list({ limit: 200 }),
  });

  if (dashboardQ.isError) {
    return (
      <div className="p-10">
        <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-6 text-sm">
          Gagal memuat dashboard: {(dashboardQ.error as ApiError)?.message}
        </div>
      </div>
    );
  }

  const data = dashboardQ.data;
  const counts = data?.counts;
  const recent = usersQ.data?.items ?? [];

  const socialAccounts = socialQ.data?.items ?? [];
  const totalSocial = socialAccounts.length;
  const platformCounts: Record<string, number> = {};
  for (const a of socialAccounts) platformCounts[a.platform] = (platformCounts[a.platform] ?? 0) + 1;

  const platforms = [
    { key: Platform.INSTAGRAM, name: 'Instagram', color: 'bg-pink-500' },
    { key: Platform.FACEBOOK,  name: 'Facebook',  color: 'bg-blue-500' },
    { key: Platform.THREADS,   name: 'Threads',   color: 'bg-gray-900' },
  ];

  const stats = [
    { label: 'Total Users',     value: counts?.users,          icon: Users,     bg: 'bg-indigo-50',  fg: 'text-indigo-600' },
    { label: 'Active Brands',   value: counts?.brands,         icon: Layers,    bg: 'bg-emerald-50', fg: 'text-emerald-600' },
    { label: 'Published Posts', value: counts?.posts,          icon: FileText,  bg: 'bg-indigo-50',  fg: 'text-indigo-600' },
    { label: 'AI Jobs',         value: counts?.aiJobs,         icon: Sparkles,  bg: 'bg-amber-50',   fg: 'text-amber-600' },
  ];

  const quickStats = [
    { label: 'Active users',    value: counts?.activeUsers,     note: `${counts?.users ?? 0} total`,         icon: Users,        bg: 'bg-indigo-50', fg: 'text-indigo-600' },
    { label: 'Social accounts', value: counts?.socialAccounts,  note: 'Connected + expired',                 icon: Link2,        bg: 'bg-emerald-50', fg: 'text-emerald-600' },
    { label: 'Comments',        value: counts?.comments,        note: 'All platforms',                       icon: MessageSquare, bg: 'bg-amber-50',  fg: 'text-amber-600' },
  ];

  return (
    <div className="p-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Live dari <code className="font-mono text-xs">/api/admin/dashboard</code>.
        </p>
      </div>

      {dashboardQ.isLoading && (
        <div className="py-20 flex items-center justify-center text-gray-400">
          <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading dashboard…
        </div>
      )}

      {!dashboardQ.isLoading && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-500">{s.label}</span>
                    <div className={`${s.bg} ${s.fg} w-9 h-9 rounded-lg grid place-items-center`}>
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-4xl font-bold text-gray-900 mb-2">{s.value ?? '—'}</div>
                  <div className="text-xs text-gray-400">From database</div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
            <div className="xl:col-span-2 bg-white border border-gray-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Recent Users</h2>
                <a href="/users" className="text-sm font-semibold text-indigo-600 hover:underline">View All →</a>
              </div>
              {usersQ.isLoading && <div className="py-6 text-center text-gray-400 text-sm">Loading…</div>}
              {!usersQ.isLoading && recent.length === 0 && (
                <div className="py-6 text-center text-gray-400 text-sm">Belum ada user.</div>
              )}
              {!usersQ.isLoading && recent.length > 0 && (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs uppercase tracking-wider text-gray-400 border-b border-gray-100">
                      <th className="text-left py-3 px-2 font-medium">User</th>
                      <th className="text-left py-3 px-2 font-medium">Email</th>
                      <th className="text-left py-3 px-2 font-medium">Status</th>
                      <th className="text-left py-3 px-2 font-medium">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((u) => (
                      <tr key={u.id} className="border-b border-gray-50 last:border-0">
                        <td className="py-3 px-2 font-medium">{u.name}</td>
                        <td className="py-3 px-2 text-gray-500">{u.email}</td>
                        <td className="py-3 px-2"><StatusPill status={u.status} /></td>
                        <td className="py-3 px-2 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-lg font-semibold mb-1">Platform Overview</h2>
              <p className="text-sm text-gray-500 mb-5">Social accounts per platform</p>
              <div className="space-y-5">
                {platforms.map((p) => {
                  const count = platformCounts[p.key] ?? 0;
                  const percent = totalSocial ? Math.round((count / totalSocial) * 100) : 0;
                  return (
                    <div key={p.key}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className={`w-6 h-6 rounded ${p.color} text-white text-xs font-bold grid place-items-center`}>
                            {p.name[0]}
                          </span>
                          <span className="font-medium text-sm">{p.name}</span>
                        </div>
                        <span className="text-sm font-mono">{count}</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full ${p.color} rounded-full`} style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {quickStats.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
                  <div className={`${s.bg} ${s.fg} w-12 h-12 rounded-lg grid place-items-center shrink-0`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm text-gray-500">{s.label}</div>
                    <div className="text-2xl font-bold">{s.value ?? '—'}</div>
                    <div className="text-xs text-gray-400">{s.note}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Recent activity</h2>
              <a href="/activity-logs" className="text-sm font-semibold text-indigo-600 hover:underline">View All →</a>
            </div>
            <div className="divide-y divide-gray-100">
              {(data?.recentActivity ?? []).length === 0 && (
                <div className="py-6 text-center text-gray-400 text-sm">Belum ada activity.</div>
              )}
              {(data?.recentActivity ?? []).map((a) => (
                <div key={a.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <span className="font-medium">{a.user?.name ?? 'System'}</span>
                    <span className="text-gray-500"> {a.action} </span>
                    <span className="font-mono text-xs text-gray-400">{a.entity}</span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(a.createdAt).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
