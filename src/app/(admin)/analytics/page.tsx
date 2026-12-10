'use client';
import { Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { adminAnalytics } from '@/lib/api/admin/monitoring';
import { ApiError } from '@/lib/api/client';

export default function AnalyticsPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin', 'analytics'],
    queryFn: adminAnalytics.get,
  });

  if (isLoading) {
    return (
      <div className="p-10 flex items-center justify-center text-gray-400 py-20">
        <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading analytics…
      </div>
    );
  }
  if (isError) {
    return (
      <div className="p-10">
        <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-6 text-sm">
          Gagal memuat analytics: {(error as ApiError)?.message}
        </div>
      </div>
    );
  }

  const t = data!.totals;
  const perPlatform = data!.perPlatform;
  const topBrands = data!.topBrands;

  const cards = [
    { label: 'Published posts', value: t.publishedPosts, note: `${t.scheduledPosts} scheduled · ${t.failedPosts} failed` },
    { label: 'Engagement rate', value: `${t.engagementRate}%`, note: `${t.positiveComments}/${t.totalComments} positive` },
    { label: 'Active brands',  value: t.totalBrands, note: `${t.totalSocial} social accounts` },
    { label: 'Draft posts',    value: t.draftPosts, note: `${t.scheduledPosts} scheduled next` },
  ];

  const maxPlatform = Math.max(1, ...perPlatform.map((p) => p.count));
  const maxTopBrand = Math.max(1, ...topBrands.map((b) => b.posts));

  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold">Analytics</h1>
      <p className="text-sm text-gray-500 mt-1 mb-6">
        Live dari <code className="font-mono text-xs">/api/admin/analytics</code>.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {cards.map((c) => (
          <div key={c.label} className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="text-sm text-gray-500 mb-2">{c.label}</div>
            <div className="text-4xl font-bold mb-2">{c.value}</div>
            <div className="text-xs text-gray-400">{c.note}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-1">Published posts per platform</h2>
          <p className="text-sm text-gray-500 mb-5">Distribusi berdasarkan social_account.platform.</p>
          {perPlatform.length === 0 && (
            <div className="py-6 text-center text-sm text-gray-400">Belum ada post terbit.</div>
          )}
          <div className="space-y-4">
            {perPlatform.map((p) => (
              <div key={p.platform}>
                <div className="flex items-center justify-between mb-2">
                  <span className="capitalize font-medium">{p.platform}</span>
                  <span className="text-sm font-mono">{p.count}</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(p.count / maxPlatform) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-1">Top brands by published posts</h2>
          <p className="text-sm text-gray-500 mb-5">Top 5 dari semua brand.</p>
          {topBrands.length === 0 && (
            <div className="py-6 text-center text-sm text-gray-400">Belum ada data brand.</div>
          )}
          <div className="space-y-4">
            {topBrands.map((b) => (
              <div key={b.id}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{b.name}</span>
                  <span className="text-sm font-mono">{b.posts}</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(b.posts / maxTopBrand) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-lg font-semibold mb-1">Sentiment summary</h2>
        <p className="text-sm text-gray-500 mb-5">Dari semua comment_labels yang sudah diproses.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-5">
            <div className="text-sm text-emerald-700 font-medium mb-2">Positive</div>
            <div className="text-3xl font-bold">{t.positiveComments}</div>
            <div className="text-xs text-gray-500 mt-1">
              {t.totalComments ? Math.round((t.positiveComments / t.totalComments) * 100) : 0}% of total
            </div>
          </div>
          <div className="bg-rose-50 border border-rose-100 rounded-lg p-5">
            <div className="text-sm text-rose-700 font-medium mb-2">Negative</div>
            <div className="text-3xl font-bold">{t.negativeComments}</div>
            <div className="text-xs text-gray-500 mt-1">
              {t.totalComments ? Math.round((t.negativeComments / t.totalComments) * 100) : 0}% of total
            </div>
          </div>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-5">
            <div className="text-sm text-gray-700 font-medium mb-2">Total comments</div>
            <div className="text-3xl font-bold">{t.totalComments}</div>
            <div className="text-xs text-gray-500 mt-1">All platforms</div>
          </div>
        </div>
      </div>
    </div>
  );
}
