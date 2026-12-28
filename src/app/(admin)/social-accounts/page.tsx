'use client';
import { useState } from 'react';
import { MoreHorizontal, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Pagination, StatusPill } from '@/components/admin/ListControls';
import { FilterSelect } from '@/components/ui/FilterSelect';
import { adminSocialAccounts } from '@/lib/api/admin/monitoring';
import { Platform } from '@/types/admin';
import { ApiError } from '@/lib/api/client';

const QK = ['admin', 'social-accounts'] as const;

export default function SocialAccountsPage() {
  const [search, setSearch] = useState('');
  const [platform, setPlatform] = useState<'all' | Platform>('all');
  const [status, setStatus] = useState<'all' | 'connected' | 'expired' | 'disconnected'>('all');

  const { data, isLoading, isError, error } = useQuery({
    queryKey: [...QK, search],
    queryFn: () => adminSocialAccounts.list({ search: search || undefined, limit: 100 }),
  });
  const accounts = data?.items ?? [];

  const filtered = accounts.filter((a) =>
    (platform === 'all' || a.platform === platform) &&
    (status === 'all' || a.status === status));

  const stats = {
    total: data?.total ?? 0,
    connected: accounts.filter((a) => a.status === 'connected').length,
    expired: accounts.filter((a) => a.status === 'expired').length,
    disconnected: accounts.filter((a) => a.status === 'disconnected').length,
  };

  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold">Social Accounts</h1>
      <p className="text-sm text-gray-500 mt-1 mb-6">Live dari <code className="font-mono text-xs">/api/admin/social-accounts</code>.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <KpiCard label="Total accounts" value={String(stats.total)} note="All platforms" />
        <KpiCard label="Connected" value={String(stats.connected)} note={`${stats.total ? Math.round((stats.connected / stats.total) * 100) : 0}% healthy`} />
        <KpiCard label="Expired tokens" value={String(stats.expired)} note="Reconnect required" />
        <KpiCard label="Disconnected" value={String(stats.disconnected)} note="Review connections" />
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="relative w-72">
          <input placeholder="Search accounts…" value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-3 pr-9 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <FilterSelect label="Platform" value={platform} onChange={(v) => setPlatform(v as typeof platform)}
          options={[
            { value: 'all', label: 'All' },
            { value: Platform.INSTAGRAM, label: 'Instagram' },
            { value: Platform.FACEBOOK, label: 'Facebook' },
            { value: Platform.THREADS, label: 'Threads' },
          ]} />
        <FilterSelect label="Status" value={status} onChange={(v) => setStatus(v as typeof status)}
          options={[
            { value: 'all', label: 'All' },
            { value: 'connected', label: 'Connected' },
            { value: 'expired', label: 'Expired' },
            { value: 'disconnected', label: 'Disconnected' },
          ]} />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">Social accounts</h2>
          <button className="text-gray-400 hover:text-gray-600"><MoreHorizontal className="w-5 h-5" /></button>
        </div>

        {isLoading && (
          <div className="py-16 flex items-center justify-center text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading accounts…
          </div>
        )}
        {isError && (
          <div className="py-10 text-center text-sm text-rose-600">
            {(error as ApiError)?.message ?? 'Gagal memuat.'}
          </div>
        )}

        {!isLoading && !isError && (
          <>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-[11px] uppercase tracking-wider text-gray-400">
                <tr>
                  <th className="text-left py-3 px-6 font-medium">Platform</th>
                  <th className="text-left py-3 px-6 font-medium">Account / ID</th>
                  <th className="text-left py-3 px-6 font-medium">Brand</th>
                  <th className="text-left py-3 px-6 font-medium">Owner</th>
                  <th className="text-left py-3 px-6 font-medium">Status</th>
                  <th className="text-left py-3 px-6 font-medium">Connected</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="py-10 text-center text-sm text-gray-400">
                    {accounts.length === 0 ? 'Belum ada social account.' : 'No accounts match filter.'}
                  </td></tr>
                )}
                {filtered.map((a) => (
                  <tr key={a.id} className="border-t border-gray-100">
                    <td className="py-4 px-6 text-gray-600 capitalize">{a.platform}</td>
                    <td className="py-4 px-6">
                      <div className="font-medium">{a.accountName}</div>
                      <div className="text-xs text-gray-400">{a.accountId}</div>
                    </td>
                    <td className="py-4 px-6 text-gray-600">{a.brand?.name ?? '—'}</td>
                    <td className="py-4 px-6 text-gray-600">{a.brand?.user?.name ?? '—'}</td>
                    <td className="py-4 px-6"><StatusPill status={a.status} /></td>
                    <td className="py-4 px-6 text-gray-600">{new Date(a.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
              <span className="text-sm text-gray-500">Showing {filtered.length} of {data?.total ?? accounts.length}</span>
              <Pagination />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function KpiCard({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="text-sm text-gray-500 mb-2">{label}</div>
      <div className="text-4xl font-bold mb-3">{value}</div>
      <div className="text-xs text-gray-500">{note}</div>
    </div>
  );
}
