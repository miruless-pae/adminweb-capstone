'use client';
import { useState } from 'react';
import { Plus, Trash2, Pencil, Loader2 } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Toggle } from '@/components/ui/Toggle';
import { Modal } from '@/components/ui/Modal';
import { AddModelForm, type AddModelValues } from '@/components/forms/AddModelForm';
import { ConfirmAction } from '@/components/ui/ConfirmAction';
import { aiModels } from '@/lib/api/admin/ai-models';
import type { AiModel } from '@/types/admin';
import { ApiError } from '@/lib/api/client';

const QK = ['admin', 'ai-models'] as const;

const defaults = [
  { job: 'Generate image',     model: 'sdxl' },
  { job: 'Regenerate image',   model: 'sdxl' },
  { job: 'Remove background',  model: 'rembg-1.4' },
  { job: 'Caption generation', model: 'gpt-4' },
];

const costCaps = [
  { brand: 'VIBR Studio',  spent: 128, cap: 200, color: 'bg-indigo-500', warning: false },
  { brand: 'Kopi Senja',   spent: 84,  cap: 100, color: 'bg-amber-500',  warning: true  },
  { brand: 'Bloom Beauty', spent: 42,  cap: 150, color: 'bg-indigo-500', warning: false },
];

function toDto(v: AddModelValues) {
  return {
    modelId: v.identifier,
    displayName: v.identifier,
    provider: v.provider,
    useCase: v.useCase,
    costPer1k: v.costPer1k.toString(),
    notes: v.notes ?? undefined,
  };
}

export default function AiModelsPage() {
  const qc = useQueryClient();
  const [addOpen, setAddOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { data: models = [], isLoading, isError, error } = useQuery({
    queryKey: QK,
    queryFn: aiModels.list,
  });

  const editing = models.find((m) => m.id === editingId);

  const invalidate = () => qc.invalidateQueries({ queryKey: QK });

  const createMut = useMutation({
    mutationFn: (v: AddModelValues) => aiModels.create(toDto(v)),
    onSuccess: (m) => { invalidate(); toast.success(`Model "${m.modelId}" ditambahkan`); },
    onError: (e: ApiError) => toast.error(e.message),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, v }: { id: string; v: AddModelValues }) => aiModels.update(id, toDto(v)),
    onSuccess: (m) => { invalidate(); toast.success(`Model "${m.modelId}" diperbarui`); },
    onError: (e: ApiError) => toast.error(e.message),
  });

  const toggleMut = useMutation({
    mutationFn: (m: AiModel) => aiModels.update(m.id, { isEnabled: !m.isEnabled }),
    onSuccess: () => invalidate(),
    onError: (e: ApiError) => toast.error(e.message),
  });

  const removeMut = useMutation({
    mutationFn: (id: string) => aiModels.remove(id),
    onSuccess: (_d, id) => {
      invalidate();
      const m = models.find((x) => x.id === id);
      toast.success(`${m?.modelId ?? 'Model'} dihapus`);
    },
    onError: (e: ApiError) => toast.error(e.message),
  });

  return (
    <div className="p-10">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">AI Models</h1>
          <p className="text-sm text-gray-500 mt-1">
            Monitor active models, defaults, and per-brand cost caps.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <KpiCard label="Total models" value={String(models.length)} delta={isLoading ? 'Loading…' : 'From backend'} dir="flat" />
        <KpiCard label="Active" value={String(models.filter((m) => m.isEnabled).length)} delta="isEnabled=true" dir="up" />
        <KpiCard label="Default set" value={String(models.filter((m) => m.isDefault).length)} delta="isDefault=true" dir="flat" />
        <KpiCard label="Providers" value={String(new Set(models.map((m) => m.provider)).size)} delta="distinct provider" dir="flat" />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold">Active models</h2>
            <p className="text-sm text-gray-500 mt-1">
              Data live dari <code className="font-mono text-xs">/api/admin/ai-models</code>.
            </p>
          </div>
          <button type="button" onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-2 h-10 px-4 border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-50">
            <Plus className="w-4 h-4" /> Add model
          </button>
        </div>

        {isLoading && (
          <div className="py-16 flex items-center justify-center text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading models…
          </div>
        )}

        {isError && (
          <div className="py-10 text-center text-sm text-rose-600">
            Gagal memuat: {(error as ApiError)?.message ?? 'Unknown error'}
          </div>
        )}

        {!isLoading && !isError && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-gray-400 border-b border-gray-100">
                  <th className="text-left py-3 px-3 font-medium">Model</th>
                  <th className="text-left py-3 px-3 font-medium">Provider</th>
                  <th className="text-left py-3 px-3 font-medium">Use case</th>
                  <th className="text-right py-3 px-3 font-medium">Cost / 1K</th>
                  <th className="text-center py-3 px-3 font-medium">Status</th>
                  <th className="text-right py-3 px-3 font-medium w-32"></th>
                </tr>
              </thead>
              <tbody>
                {models.length === 0 && (
                  <tr><td colSpan={6} className="py-10 text-center text-sm text-gray-400">Belum ada model. Klik Add model untuk mulai.</td></tr>
                )}
                {models.map((m) => (
                  <tr key={m.id} className="border-b border-gray-50 last:border-0">
                    <td className="py-4 px-3">
                      <div className="font-semibold">{m.modelId}</div>
                      <div className="text-xs text-gray-400">{m.displayName}</div>
                    </td>
                    <td className="py-4 px-3 text-gray-600">{m.provider}</td>
                    <td className="py-4 px-3 text-gray-600">{m.useCase}</td>
                    <td className="py-4 px-3 text-right font-mono text-gray-700">${m.costPer1k}</td>
                    <td className="py-4 px-3 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium
                        ${m.isEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${m.isEnabled ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                        {m.isEnabled ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="py-4 px-3 text-right">
                      <div className="flex justify-end items-center gap-2">
                        <Toggle defaultOn={m.isEnabled} label={m.modelId}
                          onChange={() => toggleMut.mutate(m)} toastOnChange={false} />
                        <button type="button" onClick={() => setEditingId(m.id)}
                          className="p-1.5 text-gray-400 hover:text-indigo-600" title="Edit">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <ConfirmAction message={`Hapus model "${m.modelId}"?`}
                          successMessage={`${m.modelId} dihapus`}
                          onConfirm={() => removeMut.mutate(m.id)}
                          className="p-1.5 text-gray-400 hover:text-rose-600">
                          <Trash2 className="w-4 h-4" />
                        </ConfirmAction>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-1">Default models per job</h3>
          <p className="text-sm text-gray-500 mb-4">Pick the primary model to use when no override is specified.</p>
          <div className="divide-y divide-gray-100">
            {defaults.map((d) => (
              <div key={d.job} className="flex items-center justify-between py-3">
                <span className="text-sm text-gray-700">{d.job}</span>
                <span className="text-sm font-mono text-gray-900">{d.model}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-1">Cost caps per brand</h3>
          <p className="text-sm text-gray-500 mb-4">Monthly soft cap. Brand gets a notification at 80%.</p>
          <div className="space-y-5">
            {costCaps.map((c) => {
              const percent = Math.min(100, (c.spent / c.cap) * 100);
              return (
                <div key={c.brand}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{c.brand}</span>
                    <span className={`text-sm font-mono ${c.warning ? 'text-amber-600 font-semibold' : 'text-gray-700'}`}>
                      ${c.spent} / ${c.cap}
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full ${c.color} rounded-full`} style={{ width: `${percent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)}
        title="Add AI model"
        description="POST /admin/ai-models — langsung ke backend.">
        <AddModelForm onDone={() => setAddOpen(false)}
          onSubmit={(v) => createMut.mutate(v)} />
      </Modal>

      <Modal open={!!editing} onClose={() => setEditingId(null)}
        title={`Edit model: ${editing?.modelId ?? ''}`}
        description={`PATCH /admin/ai-models/${editing?.id ?? ''}.`}>
        {editing && (
          <AddModelForm mode="edit"
            defaults={{
              identifier: editing.modelId,
              provider: editing.provider as AddModelValues['provider'],
              useCase: editing.useCase,
              costPer1k: parseFloat(editing.costPer1k) || 0,
              notes: editing.notes ?? undefined,
            }}
            onDone={() => setEditingId(null)}
            onSubmit={(v) => updateMut.mutate({ id: editing.id, v })} />
        )}
      </Modal>
    </div>
  );
}

function KpiCard({ label, value, delta, dir }: { label: string; value: string; delta: string; dir: 'up' | 'down' | 'flat' }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="text-sm text-gray-500 mb-2">{label}</div>
      <div className="text-3xl font-bold">{value}</div>
      <div className={`text-xs mt-2 font-medium
        ${dir === 'up' ? 'text-emerald-600' : dir === 'down' ? 'text-rose-600' : 'text-gray-400'}`}>
        {delta}
      </div>
    </div>
  );
}
