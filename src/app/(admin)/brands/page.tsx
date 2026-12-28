'use client';
import { useState } from 'react';
import Link from 'next/link';
import { MoreHorizontal, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Pagination } from '@/components/admin/ListControls';
import { InfoButton } from '@/components/ui/InfoButton';
import { FilterSelect } from '@/components/ui/FilterSelect';
import { adminBrands } from '@/lib/api/admin/monitoring';
import { ApiError } from '@/lib/api/client';

const QK = ['admin', 'brands'] as const;

export default function BrandsPage() {
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('all');

  const { data, isLoading, isError, error } = useQuery({
    queryKey: [...QK, search],
    queryFn: () => adminBrands.list({ search: search || undefined, limit: 100 }),
  });
  const brands = data?.items ?? [];
  const industries = Array.from(new Set(brands.map((b) => b.industry).filter(Boolean) as string[]));

  const filtered = brands.filter((b) => industry === 'all' || b.industry === industry);

  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold">Brands</h1>
      <p className="text-sm text-gray-500 mt-1 mb-6">Live dari <code className="font-mono text-xs">/api/admin/brands</code>.</p>

      <div className="flex items-center gap-3 mb-6">
        <div className="relative w-72">
          <input placeholder="Search brand or owner…" value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-3 pr-9 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <FilterSelect label="Industry" value={industry} onChange={setIndustry}
          options={[{ value: 'all', label: 'All' }, ...industries.map((i) => ({ value: i, label: i }))]} />
        <div className="ml-auto">
          <InfoButton message="Export belum tersedia di backend" type="info"
            className="h-10 px-4 border border-gray-200 rounded-lg text-sm font-semibold bg-white hover:bg-gray-50">
            Export brands
          </InfoButton>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">All brands <span className="text-gray-400 font-normal text-sm">· {data?.total ?? 0}</span></h2>
          <button className="text-gray-400 hover:text-gray-600"><MoreHorizontal className="w-5 h-5" /></button>
        </div>

        {isLoading && (
          <div className="py-16 flex items-center justify-center text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading brands…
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
                  <th className="text-left py-3 px-6 font-medium">Brand</th>
                  <th className="text-left py-3 px-6 font-medium">Owner</th>
                  <th className="text-left py-3 px-6 font-medium">Industry</th>
                  <th className="text-left py-3 px-6 font-medium">Tone of voice</th>
                  <th className="text-left py-3 px-6 font-medium">Colors</th>
                  <th className="text-left py-3 px-6 font-medium">Created</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="py-10 text-center text-sm text-gray-400">
                    {brands.length === 0 ? 'Belum ada brand.' : 'No brands match filter.'}
                  </td></tr>
                )}
                {filtered.map((b) => (
                  <tr key={b.id} className="border-t border-gray-100 align-top hover:bg-gray-50">
                    <td className="py-4 px-6 font-medium">
                      <Link href={`/brands/${b.id}`} className="hover:text-indigo-600">{b.name}</Link>
                    </td>
                    <td className="py-4 px-6 text-gray-600">{b.user?.name ?? '—'}</td>
                    <td className="py-4 px-6 text-gray-600">{b.industry ?? '—'}</td>
                    <td className="py-4 px-6 text-gray-600">{b.toneOfVoice ?? '—'}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        {b.primaryColor && <ColorDot c={b.primaryColor} />}
                        {b.secondaryColor && <ColorDot c={b.secondaryColor} />}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-600">{new Date(b.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
              <span className="text-sm text-gray-500">Showing {filtered.length} of {data?.total ?? brands.length}</span>
              <Pagination />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ColorDot({ c }: { c: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="w-3 h-3 rounded-full border border-gray-200" style={{ background: c }} />
      <span className="text-xs font-mono text-gray-500">{c}</span>
    </div>
  );
}
