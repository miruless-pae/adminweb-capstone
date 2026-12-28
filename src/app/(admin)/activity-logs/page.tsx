'use client';
import { Fragment, useState } from 'react';
import { ChevronDown, ChevronUp, MoreHorizontal, Loader2, Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Pagination } from '@/components/admin/ListControls';
import { adminActivityLogs } from '@/lib/api/admin/monitoring';
import { ApiError } from '@/lib/api/client';

const QK = ['admin', 'activity-logs'] as const;

export default function ActivityLogsPage() {
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [entityFilter, setEntityFilter] = useState('all');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const { data, isLoading, isError, error } = useQuery({
    queryKey: [...QK, search],
    queryFn: () => adminActivityLogs.list({ search: search || undefined, limit: 100 }),
  });
  const logs = data?.items ?? [];

  const actions = Array.from(new Set(logs.map((l) => l.action)));
  const entities = Array.from(new Set(logs.map((l) => l.entity)));

  const filtered = logs.filter((l) =>
    (actionFilter === 'all' || l.action === actionFilter) &&
    (entityFilter === 'all' || l.entity === entityFilter));

  const toggleExpand = (id: string) => setExpanded((s) => {
    const n = new Set(s);
    if (n.has(id)) n.delete(id); else n.add(id);
    return n;
  });

  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold">Activity Logs</h1>
      <p className="text-sm text-gray-500 mt-1 mb-6">Live dari <code className="font-mono text-xs">/api/admin/activity-logs</code>.</p>

      <div className="flex items-center gap-3 mb-6">
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input placeholder="Search action, entity, user…" value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-3 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <FilterSelect label="Action" value={actionFilter} onChange={setActionFilter}
          options={[{ value: 'all', label: 'All actions' }, ...actions.map((a) => ({ value: a, label: a }))]} />
        <FilterSelect label="Entity" value={entityFilter} onChange={setEntityFilter}
          options={[{ value: 'all', label: 'All entities' }, ...entities.map((e) => ({ value: e, label: e }))]} />
        <div className="ml-auto text-sm text-gray-400">{data?.total ?? 0} events</div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">Audit trail</h2>
          <button className="text-gray-400 hover:text-gray-600"><MoreHorizontal className="w-5 h-5" /></button>
        </div>

        {isLoading && (
          <div className="py-16 flex items-center justify-center text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading events…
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
                  <th className="w-8"></th>
                  <th className="text-left py-3 px-6 font-medium">When</th>
                  <th className="text-left py-3 px-6 font-medium">User</th>
                  <th className="text-left py-3 px-6 font-medium">Action</th>
                  <th className="text-left py-3 px-6 font-medium">Entity</th>
                  <th className="text-left py-3 px-6 font-medium">Metadata</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="py-10 text-center text-sm text-gray-400">
                    {logs.length === 0 ? 'Belum ada event.' : 'No events match filter.'}
                  </td></tr>
                )}
                {filtered.map((l) => {
                  const open = expanded.has(l.id);
                  return (
                    <Fragment key={l.id}>
                      <tr className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer"
                        onClick={() => toggleExpand(l.id)}>
                        <td className="px-2 text-gray-400">
                          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </td>
                        <td className="py-4 px-6 text-gray-600 whitespace-nowrap">
                          {new Date(l.createdAt).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-4 px-6 font-medium">{l.user?.name ?? 'System'}</td>
                        <td className="py-4 px-6">
                          <span className="inline-block px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-medium">
                            {l.action}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-gray-600 font-mono text-xs">{l.entity}</td>
                        <td className="py-4 px-6 text-gray-500 text-xs font-mono truncate max-w-xs">
                          {l.metadata ? JSON.stringify(l.metadata) : '—'}
                        </td>
                      </tr>
                      {open && (
                        <tr className="bg-gray-50">
                          <td colSpan={6} className="px-10 py-4">
                            <div className="text-xs text-gray-500 mb-1">User email: {l.user?.email ?? '—'}</div>
                            <div className="text-xs text-gray-500 mb-1">Entity ID: {l.entityId ?? '—'}</div>
                            <pre className="text-xs bg-white border border-gray-200 rounded p-3 overflow-x-auto">
{JSON.stringify(l.metadata ?? {}, null, 2)}
                            </pre>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
              <span className="text-sm text-gray-500">Showing {filtered.length} of {data?.total ?? logs.length}</span>
              <Pagination />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function FilterSelect({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="h-10 pl-3 pr-9 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none">
        {options.map((o) => <option key={o.value} value={o.value}>{label}: {o.label}</option>)}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
    </div>
  );
}
