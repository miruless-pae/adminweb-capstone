'use client';
import { useState } from 'react';
import { MoreHorizontal, CheckSquare, Square, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Tabs, Pagination, StatusPill } from '@/components/admin/ListControls';
import { InfoButton } from '@/components/ui/InfoButton';
import { FilterSelect } from '@/components/ui/FilterSelect';
import { adminComments } from '@/lib/api/admin/monitoring';
import { ApiError } from '@/lib/api/client';

const QK = ['admin', 'comments'] as const;
const COMMENT_TABS = ['All', 'Positive', 'Negative', 'Question'] as const;
type CommentTab = (typeof COMMENT_TABS)[number];

export default function CommentsPage() {
  const [tab, setTab] = useState<CommentTab>('All');
  const [search, setSearch] = useState('');
  const [resolution, setResolution] = useState<'all' | 'resolved' | 'open'>('all');
  const [platform, setPlatform] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');

  const { data, isLoading, isError, error } = useQuery({
    queryKey: [...QK, search],
    queryFn: () => adminComments.list({ search: search || undefined, limit: 100 }),
  });
  const comments = data?.items ?? [];

  const platforms = Array.from(new Set(
    comments.map((c) => c.publishedPost?.schedule?.socialAccount?.platform).filter(Boolean) as string[]
  ));
  const brandList = Array.from(new Set(
    comments.map((c) => c.publishedPost?.schedule?.brand?.name).filter(Boolean) as string[]
  ));

  const counts: Record<CommentTab, number> = {
    All: comments.length,
    Positive: comments.filter((c) => c.label?.label === 'positive').length,
    Negative: comments.filter((c) => c.label?.label === 'negative').length,
    Question: comments.filter((c) => c.label?.label === 'question').length,
  };

  const filtered = comments.filter((c) =>
    (tab === 'All' || c.label?.label === tab.toLowerCase()) &&
    (resolution === 'all' || (resolution === 'resolved' && c.resolved) || (resolution === 'open' && !c.resolved)) &&
    (platform === 'all' || c.publishedPost?.schedule?.socialAccount?.platform === platform) &&
    (brandFilter === 'all' || c.publishedPost?.schedule?.brand?.name === brandFilter));

  const unresolved = comments.filter((c) => !c.resolved).length;
  const neg = comments.filter((c) => !c.resolved && c.label?.label === 'negative').length;
  const q = comments.filter((c) => !c.resolved && c.label?.label === 'question').length;

  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold">Comments Moderation</h1>
      <p className="text-sm text-gray-500 mt-1 mb-6">Live dari <code className="font-mono text-xs">/api/admin/comments</code>.</p>

      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 mb-6 flex items-center justify-between">
        <div>
          <div className="text-indigo-700 font-bold text-lg">{unresolved} comments need a reply</div>
          <div className="text-sm text-gray-600 mt-1">{neg} negative comments and {q} questions are still unresolved.</div>
        </div>
        <InfoButton message="Opening unresolved comments filter…" type="info"
          className="h-11 px-5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700">
          Review unresolved
        </InfoButton>
      </div>

      <Tabs tabs={COMMENT_TABS.map((l) => [l, String(counts[l]), tab === l])}
        onSelect={(l) => setTab(l as CommentTab)} />

      <div className="flex items-center gap-3 mb-6">
        <div className="relative w-60">
          <input placeholder="Search comments…" value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-3 pr-9 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <FilterSelect label="Resolution" value={resolution} onChange={(v) => setResolution(v as typeof resolution)}
          options={[
            { value: 'all', label: 'All' },
            { value: 'open', label: 'Open' },
            { value: 'resolved', label: 'Resolved' },
          ]} />
        <FilterSelect label="Platform" value={platform} onChange={setPlatform}
          options={[{ value: 'all', label: 'All' }, ...platforms.map((p) => ({ value: p, label: p }))]} />
        <FilterSelect label="Brand" value={brandFilter} onChange={setBrandFilter}
          options={[{ value: 'all', label: 'All' }, ...brandList.map((b) => ({ value: b, label: b }))]} />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">Comment inbox</h2>
          <button className="text-gray-400 hover:text-gray-600"><MoreHorizontal className="w-5 h-5" /></button>
        </div>

        {isLoading && (
          <div className="py-16 flex items-center justify-center text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading comments…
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
                  <th className="text-left py-3 px-6 font-medium">Author</th>
                  <th className="text-left py-3 px-6 font-medium">Message</th>
                  <th className="text-left py-3 px-6 font-medium">Sentiment</th>
                  <th className="text-left py-3 px-6 font-medium">Post</th>
                  <th className="text-left py-3 px-6 font-medium">Brand</th>
                  <th className="text-left py-3 px-6 font-medium">Platform</th>
                  <th className="text-left py-3 px-6 font-medium">When</th>
                  <th className="text-left py-3 px-6 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={8} className="py-10 text-center text-sm text-gray-400">
                    {comments.length === 0 ? 'Belum ada comment.' : 'No comments match filter.'}
                  </td></tr>
                )}
                {filtered.map((c) => (
                  <tr key={c.id} className="border-t border-gray-100 align-top hover:bg-gray-50">
                    <td className="py-4 px-6 text-indigo-600 font-medium">@{c.authorName}</td>
                    <td className="py-4 px-6 text-gray-700 whitespace-pre-line max-w-md">{c.message}</td>
                    <td className="py-4 px-6">
                      {c.label ? <StatusPill status={c.label.label} /> : <span className="text-xs text-gray-400">—</span>}
                    </td>
                    <td className="py-4 px-6 text-gray-600">{c.publishedPost?.schedule?.title ?? '—'}</td>
                    <td className="py-4 px-6 text-gray-600">{c.publishedPost?.schedule?.brand?.name ?? '—'}</td>
                    <td className="py-4 px-6 text-gray-600 capitalize">{c.publishedPost?.schedule?.socialAccount?.platform ?? '—'}</td>
                    <td className="py-4 px-6 text-gray-600 whitespace-nowrap">{new Date(c.commentedAt).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-1.5 text-sm">
                        {c.resolved
                          ? <CheckSquare className="w-4 h-4 text-indigo-600" />
                          : <Square className="w-4 h-4 text-gray-400" />}
                        <span className={c.resolved ? 'text-gray-700' : 'text-gray-500'}>
                          {c.resolved ? 'Resolved' : 'Open'}
                        </span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
              <span className="text-sm text-gray-500">Showing {filtered.length} of {data?.total ?? comments.length}</span>
              <Pagination />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
