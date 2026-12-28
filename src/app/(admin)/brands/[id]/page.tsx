'use client';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2, Layers, User, Palette } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { adminBrands } from '@/lib/api/admin/monitoring';
import { ApiError } from '@/lib/api/client';
import { StatusPill } from '@/components/admin/ListControls';

export default function BrandDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: brand, isLoading, isError, error } = useQuery({
    queryKey: ['admin', 'brands', id],
    queryFn: () => adminBrands.get(id),
    enabled: !!id,
  });

  if (isLoading) {
    return <div className="p-10 flex items-center justify-center text-gray-400"><Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading…</div>;
  }
  if (isError || !brand) {
    return <div className="p-10 text-rose-600">{(error as ApiError)?.message ?? 'Brand not found'}</div>;
  }

  return (
    <div className="p-10">
      <Link href="/brands" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Brands
      </Link>

      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            {brand.primaryColor && (
              <div className="w-12 h-12 rounded-lg border border-gray-200" style={{ background: brand.primaryColor }} />
            )}
            <div>
              <h1 className="text-3xl font-bold">{brand.name}</h1>
              <p className="text-sm text-gray-500 mt-1">{brand.industry ?? 'No industry set'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <KpiCard label="Social accounts" value={String(brand.socialAccounts?.length ?? 0)} icon={Layers} />
        <KpiCard label="Posts" value={String(brand.counts?.posts ?? 0)} icon={Layers} />
        <KpiCard label="AI jobs" value={String(brand.counts?.aiJobs ?? 0)} icon={Layers} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Brand info</h2>
          <div className="space-y-3 text-sm">
            <Row label="Name" value={brand.name} />
            <Row label="Description" value={brand.description ?? '—'} />
            <Row label="Industry" value={brand.industry ?? '—'} />
            <Row label="Tone of voice" value={brand.toneOfVoice ?? '—'} />
            <Row label="Created" value={new Date(brand.createdAt).toLocaleString()} />
            <Row label="Updated" value={new Date(brand.updatedAt).toLocaleString()} />
          </div>

          {(brand.primaryColor || brand.secondaryColor) && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <h3 className="font-semibold mb-3 flex items-center gap-2"><Palette className="w-4 h-4" /> Brand colors</h3>
              <div className="flex gap-4">
                {brand.primaryColor && <ColorChip label="Primary" value={brand.primaryColor} />}
                {brand.secondaryColor && <ColorChip label="Secondary" value={brand.secondaryColor} />}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><User className="w-4 h-4" /> Owner</h2>
          {brand.user ? (
            <Link href={`/users/${brand.userId}`} className="block hover:bg-gray-50 -mx-2 px-2 py-2 rounded">
              <div className="font-semibold">{brand.user.name}</div>
              <div className="text-xs text-gray-500 font-mono">{brand.user.email}</div>
            </Link>
          ) : <div className="text-sm text-gray-400">Owner tidak tersedia.</div>}

          <h3 className="font-semibold mt-6 mb-3">Social accounts</h3>
          {(!brand.socialAccounts || brand.socialAccounts.length === 0) ? (
            <div className="text-sm text-gray-400">No connected accounts.</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {brand.socialAccounts.map((a) => (
                <div key={a.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-sm">{a.accountName}</div>
                    <div className="text-xs text-gray-500 capitalize">{a.platform}</div>
                  </div>
                  <StatusPill status={a.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-gray-500 w-32 shrink-0">{label}</span>
      <span className="text-gray-900 font-medium">{value}</span>
    </div>
  );
}

function ColorChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-sm">
      <div className="flex items-center gap-2 mb-1">
        <span className="w-6 h-6 rounded border border-gray-200" style={{ background: value }} />
        <span className="font-mono text-xs">{value}</span>
      </div>
      <div className="text-xs text-gray-500">{label}</div>
    </div>
  );
}

function KpiCard({ label, value, icon: Icon }: { label: string; value: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="flex items-center gap-3 mb-2">
        <Icon className="w-4 h-4 text-gray-400" />
        <span className="text-sm text-gray-500">{label}</span>
      </div>
      <div className="text-3xl font-bold">{value}</div>
    </div>
  );
}
