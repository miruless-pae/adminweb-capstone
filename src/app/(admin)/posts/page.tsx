'use client';
import { useState } from 'react';
import Link from 'next/link';
import { MoreHorizontal, Sparkles, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Tabs, Pagination, StatusPill } from '@/components/admin/ListControls';
import { InfoButton } from '@/components/ui/InfoButton';
import { FilterSelect } from '@/components/ui/FilterSelect';
import { adminPosts, type AdminPost } from '@/lib/api/admin/monitoring';
import { ApiError } from '@/lib/api/client';

const QK = ['admin', 'posts'] as const;
const TAB_LABELS = ['All', 'Draft', 'Scheduled', 'Publishing', 'Published', 'Failed'] as const;
type TabLabel = (typeof TAB_LABELS)[number];

export default function PostsPage() {
  const [tab, setTab] = useState<TabLabel>('All');
  const [search, setSearch] = useState('');
  const [ptype, setPtype] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');

  const { data, isLoading, isError, error } = useQuery({
    queryKey: [...QK, search],
    queryFn: () => adminPosts.list({ search: search || undefined, limit: 100 }),
  });
  const posts = data?.items ?? [];

  const types = Array.from(new Set(posts.map((p) => p.postType)));
  const brandList = Array.from(new Set(posts.map((p) => p.brand?.name).filter(Boolean) as string[]));

  const counts: Record<TabLabel, number> = {
    All: posts.length,
    Draft: posts.filter((p) => p.status === 'draft').length,
    Scheduled: posts.filter((p) => p.status === 'scheduled').length,
    Publishing: posts.filter((p) => p.status === 'publishing').length,
    Published: posts.filter((p) => p.status === 'published').length,
    Failed: posts.filter((p) => p.status === 'failed').length,
  };

  const filtered = posts.filter((p) =>
    (tab === 'All' || p.status === tab.toLowerCase()) &&
    (ptype === 'all' || p.postType === ptype) &&
    (brandFilter === 'all' || p.brand?.name === brandFilter));

  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold">Posts</h1>
      <p className="text-sm text-gray-500 mt-1 mb-6">Live dari <code className="font-mono text-xs">/api/admin/posts</code>.</p>

      <div className="flex items-center gap-3 mb-6">
        <div className="relative w-60">
          <input placeholder="Search posts…" value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-3 pr-9 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <FilterSelect label="Type" value={ptype} onChange={setPtype}
          options={[{ value: 'all', label: 'All' }, ...types.map((t) => ({ value: t, label: t }))]} />
        <FilterSelect label="Brand" value={brandFilter} onChange={setBrandFilter}
          options={[{ value: 'all', label: 'All' }, ...brandList.map((b) => ({ value: b, label: b }))]} />
        <div className="ml-auto">
          <InfoButton message="Export belum tersedia di backend" type="info"
            className="h-10 px-5 border border-gray-200 rounded-lg text-sm font-semibold bg-white hover:bg-gray-50">
            Export
          </InfoButton>
        </div>
      </div>

      <Tabs tabs={TAB_LABELS.map((l) => [l, String(counts[l]), tab === l])}
        onSelect={(l) => setTab(l as TabLabel)} />

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">All posts <span className="text-gray-400 font-normal text-sm">· {data?.total ?? 0}</span></h2>
          <button className="text-gray-400 hover:text-gray-600"><MoreHorizontal className="w-5 h-5" /></button>
        </div>

        {isLoading && (
          <div className="py-16 flex items-center justify-center text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading posts…
          </div>
        )}
        {isError && (
          <div className="py-10 text-center text-sm text-rose-600">
            {(error as ApiError)?.message ?? 'Gagal memuat.'}
          </div>
        )}

        {!isLoading && !isError && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[1100px]">
                <thead className="bg-gray-50 text-[11px] uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="text-left py-3 px-6 font-medium">Title</th>
                    <th className="text-left py-3 px-6 font-medium">Brand</th>
                    <th className="text-left py-3 px-6 font-medium">Platform</th>
                    <th className="text-left py-3 px-6 font-medium">Account</th>
                    <th className="text-left py-3 px-6 font-medium">Type</th>
                    <th className="text-left py-3 px-6 font-medium">Status</th>
                    <th className="text-left py-3 px-6 font-medium">Scheduled</th>
                    <th className="text-left py-3 px-6 font-medium">Published</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 && (
                    <tr><td colSpan={8} className="py-10 text-center text-sm text-gray-400">
                      {posts.length === 0 ? 'Belum ada post.' : 'No posts match filter.'}
                    </td></tr>
                  )}
                  {filtered.map((p) => (
                    <tr key={p.id} className="border-t border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-6 font-medium">{p.title}</td>
                      <td className="py-4 px-6 text-gray-600">{p.brand?.name ?? '—'}</td>
                      <td className="py-4 px-6 text-gray-600 capitalize">{p.socialAccount?.platform ?? '—'}</td>
                      <td className="py-4 px-6 text-gray-600">{p.socialAccount?.accountName ?? '—'}</td>
                      <td className="py-4 px-6 text-gray-600 capitalize">{p.postType}</td>
                      <td className="py-4 px-6"><StatusPill status={p.status} /></td>
                      <td className="py-4 px-6 text-gray-600">{fmt(p.scheduledAt)}</td>
                      <td className="py-4 px-6 text-gray-600">{fmt(p.publishedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
              <span className="text-sm text-gray-500">Showing {filtered.length} of {data?.total ?? posts.length}</span>
              <Pagination />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function fmt(iso: string | null) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}
