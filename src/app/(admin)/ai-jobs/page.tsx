'use client';
import { useState } from 'react';
import { MoreHorizontal, Sparkles, RotateCw, Loader2 } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Tabs, Pagination, StatusPill } from '@/components/admin/ListControls';
import { InfoButton } from '@/components/ui/InfoButton';
import { FilterSelect } from '@/components/ui/FilterSelect';
import { adminAiJobs } from '@/lib/api/admin/monitoring';
import { ApiError } from '@/lib/api/client';

const QK = ['admin', 'ai-jobs'] as const;
const JOB_TABS = ['All', 'Pending', 'Processing', 'Completed', 'Failed'] as const;
type JobTab = (typeof JOB_TABS)[number];

export default function AiJobsPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<JobTab>('All');
  const [search, setSearch] = useState('');
  const [jobType, setJobType] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');

  const { data, isLoading, isError, error } = useQuery({
    queryKey: [...QK, search],
    queryFn: () => adminAiJobs.list({ search: search || undefined, limit: 100 }),
  });
  const jobs = data?.items ?? [];
  const jobTypes = Array.from(new Set(jobs.map((j) => j.jobType)));
  const brandList = Array.from(new Set(jobs.map((j) => j.brand?.name).filter(Boolean) as string[]));

  const counts: Record<JobTab, number> = {
    All: jobs.length,
    Pending: jobs.filter((j) => j.status === 'pending').length,
    Processing: jobs.filter((j) => j.status === 'processing').length,
    Completed: jobs.filter((j) => j.status === 'completed').length,
    Failed: jobs.filter((j) => j.status === 'failed').length,
  };

  const filtered = jobs.filter((j) =>
    (tab === 'All' || j.status === tab.toLowerCase()) &&
    (jobType === 'all' || j.jobType === jobType) &&
    (brandFilter === 'all' || j.brand?.name === brandFilter));

  const stats = {
    total: data?.total ?? 0,
    processing: jobs.filter((j) => j.status === 'processing' || j.status === 'pending').length,
    completed: jobs.filter((j) => j.status === 'completed').length,
    failed: jobs.filter((j) => j.status === 'failed').length,
  };

  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold">AI Jobs Monitor</h1>
      <p className="text-sm text-gray-500 mt-1 mb-6">Live dari <code className="font-mono text-xs">/api/admin/ai-jobs</code>.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <KpiCard label="Total jobs" value={String(stats.total)} note="All time" />
        <KpiCard label="In queue" value={String(stats.processing)} note="pending + processing" />
        <KpiCard label="Completed" value={String(stats.completed)} note={`${stats.total ? Math.round((stats.completed / stats.total) * 100) : 0}% success`} />
        <KpiCard label="Failed" value={String(stats.failed)} note="Needs retry" />
      </div>

      <Tabs tabs={JOB_TABS.map((l) => [l, String(counts[l]), tab === l])}
        onSelect={(l) => setTab(l as JobTab)} />

      <div className="flex items-center gap-3 mb-6">
        <div className="relative w-60">
          <input placeholder="Search job, brand, model…" value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-3 pr-9 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <FilterSelect label="Type" value={jobType} onChange={setJobType}
          options={[{ value: 'all', label: 'All' }, ...jobTypes.map((t) => ({ value: t, label: t }))]} />
        <FilterSelect label="Brand" value={brandFilter} onChange={setBrandFilter} width="w-48"
          options={[{ value: 'all', label: 'All brands' }, ...brandList.map((b) => ({ value: b, label: b }))]} />
        <div className="ml-auto">
          <button onClick={() => qc.invalidateQueries({ queryKey: QK })}
            className="inline-flex items-center gap-2 h-10 px-4 border border-gray-200 rounded-lg text-sm font-semibold bg-white hover:bg-gray-50">
            <RotateCw className="w-4 h-4" /> Refresh jobs
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">Recent jobs</h2>
          <button className="text-gray-400 hover:text-gray-600"><MoreHorizontal className="w-5 h-5" /></button>
        </div>

        {isLoading && (
          <div className="py-16 flex items-center justify-center text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading jobs…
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
              <table className="w-full text-sm min-w-[900px]">
                <thead className="bg-gray-50 text-[11px] uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="text-left py-3 px-6 font-medium">Job ID</th>
                    <th className="text-left py-3 px-6 font-medium">Type</th>
                    <th className="text-left py-3 px-6 font-medium">Brand</th>
                    <th className="text-left py-3 px-6 font-medium">Model</th>
                    <th className="text-left py-3 px-6 font-medium">Status</th>
                    <th className="text-left py-3 px-6 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 && (
                    <tr><td colSpan={6} className="py-10 text-center text-sm text-gray-400">
                      {jobs.length === 0 ? 'Belum ada job.' : 'No jobs match filter.'}
                    </td></tr>
                  )}
                  {filtered.map((j) => (
                    <tr key={j.id} className="border-t border-gray-100">
                      <td className="py-4 px-6 font-mono text-xs">{j.id.slice(0, 8)}…{j.id.slice(-4)}</td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs bg-indigo-100 text-indigo-700">
                          <Sparkles className="w-3 h-3" /> {j.jobType}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-gray-600">{j.brand?.name ?? '—'}</td>
                      <td className="py-4 px-6 font-mono text-gray-700">{j.model ?? '—'}</td>
                      <td className="py-4 px-6"><StatusPill status={j.status} /></td>
                      <td className="py-4 px-6 text-gray-600">{new Date(j.createdAt).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
              <span className="text-sm text-gray-500">Showing {filtered.length} of {data?.total ?? jobs.length}</span>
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
