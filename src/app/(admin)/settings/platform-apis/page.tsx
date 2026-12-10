'use client';
import { useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ConfirmAction } from '@/components/ui/ConfirmAction';
import { Modal } from '@/components/ui/Modal';
import { AddApiKeyForm, type ApiKeyValues } from '@/components/forms/AddApiKeyForm';
import { platformCredentials } from '@/lib/api/admin/platform-credentials';
import { type PlatformCredential, Platform, PlatformCredentialEnv } from '@/types/admin';
import { ApiError } from '@/lib/api/client';

const QK = ['admin', 'platform-credentials'] as const;

const platformMeta: Record<string, { icon: string; color: string; name: string }> = {
  instagram: { icon: 'I', color: 'bg-rose-500', name: 'Instagram' },
  facebook:  { icon: 'F', color: 'bg-blue-500', name: 'Facebook' },
  threads:   { icon: 'T', color: 'bg-gray-900', name: 'Threads' },
};

const rateLimits = [
  { label: 'Instagram publish', value: '200 / day',    note: 'Per connected account' },
  { label: 'Facebook publish',  value: '250 / day',    note: 'Per page' },
  { label: 'Threads publish',   value: '100 / day',    note: 'Per account' },
  { label: 'Comments fetch',    value: '1,000 / hour', note: 'Shared across brands' },
];

function toDto(v: ApiKeyValues): Partial<PlatformCredential> {
  return {
    platform: v.platform as Platform,
    environment: v.environment as PlatformCredentialEnv,
    label: v.label, appId: v.appId, secretRef: v.secretRef,
    scopes: v.scopes ? v.scopes.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
  };
}

export default function PlatformApisPage() {
  const qc = useQueryClient();
  const [addOpen, setAddOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { data: creds = [], isLoading, isError, error } = useQuery({
    queryKey: QK,
    queryFn: platformCredentials.list,
  });
  const editing = creds.find((c) => c.id === editingId);
  const invalidate = () => qc.invalidateQueries({ queryKey: QK });

  const createMut = useMutation({
    mutationFn: (v: ApiKeyValues) => platformCredentials.create(toDto(v)),
    onSuccess: () => invalidate(),
    onError: (e: ApiError) => toast.error(e.message),
  });
  const updateMut = useMutation({
    mutationFn: ({ id, v }: { id: string; v: ApiKeyValues }) =>
      platformCredentials.update(id, toDto(v)),
    onSuccess: () => invalidate(),
    onError: (e: ApiError) => toast.error(e.message),
  });
  const removeMut = useMutation({
    mutationFn: (id: string) => platformCredentials.remove(id),
    onSuccess: (_d, id) => {
      invalidate();
      const c = creds.find((x) => x.id === id);
      toast.success(`${c?.label ?? 'Credential'} dihapus`);
    },
    onError: (e: ApiError) => toast.error(e.message),
  });

  return (
    <div className="p-10">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Platform APIs</h1>
          <p className="text-sm text-gray-500 mt-1">
            Live dari <code className="font-mono text-xs">/api/admin/platform-credentials</code>.
          </p>
        </div>
        <button type="button" onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-2 h-11 px-4 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700">
          <Plus className="w-4 h-4" /> Add credential
        </button>
      </div>

      {isLoading && (
        <div className="py-16 flex items-center justify-center text-gray-400 bg-white border border-gray-200 rounded-xl mb-6">
          <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading credentials…
        </div>
      )}
      {isError && (
        <div className="py-10 text-center text-sm text-rose-600 bg-white border border-gray-200 rounded-xl mb-6">
          Gagal memuat: {(error as ApiError)?.message ?? 'Unknown error'}
        </div>
      )}

      {!isLoading && !isError && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {creds.length === 0 && (
            <div className="md:col-span-3 py-16 text-center text-sm text-gray-400 bg-white border border-gray-200 rounded-xl">
              Belum ada credential. Klik Add credential untuk mulai.
            </div>
          )}
          {creds.map((c) => {
            const meta = platformMeta[c.platform] ?? { icon: '?', color: 'bg-gray-500', name: c.platform };
            return (
              <div key={c.id} className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="flex items-start justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className={`${meta.color} w-10 h-10 rounded-lg grid place-items-center text-white font-bold`}>{meta.icon}</div>
                    <div>
                      <div className="font-bold">{c.label}</div>
                      <div className="text-xs text-gray-500">{meta.name} · {c.environment}</div>
                    </div>
                  </div>
                  <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${c.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                    {c.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mb-1">App ID</div>
                <div className="font-mono text-sm mb-3 truncate" title={c.appId}>{c.appId}</div>
                <div className="text-xs text-gray-500 mb-1">Secret ref</div>
                <div className="font-mono text-xs mb-4 truncate text-gray-400" title={c.secretRef}>{c.secretRef}</div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setEditingId(c.id)}
                    className="h-9 px-3 border border-gray-200 rounded-lg text-xs font-semibold hover:bg-gray-50">Edit</button>
                  <ConfirmAction
                    message={`Delete ${c.label}? Users won't be able to publish to ${meta.name}.`}
                    successMessage={`${c.label} deleted`}
                    onConfirm={() => removeMut.mutate(c.id)}
                    className="h-9 px-3 border border-rose-200 text-rose-600 rounded-lg text-xs font-semibold hover:bg-rose-50">
                    Delete
                  </ConfirmAction>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-lg font-semibold mb-1">Rate limits</h2>
        <p className="text-sm text-gray-500 mb-5">Static reference — enforcement handled by backend.</p>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {rateLimits.map((r) => (
            <div key={r.label}>
              <div className="text-sm text-gray-500 mb-1">{r.label}</div>
              <div className="text-2xl font-bold">{r.value}</div>
              <div className="text-xs text-gray-400 mt-1">{r.note}</div>
            </div>
          ))}
        </div>
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)}
        title="Add platform credential"
        description="POST /admin/platform-credentials.">
        <AddApiKeyForm onDone={() => setAddOpen(false)}
          onSubmit={(v) => createMut.mutate(v)} />
      </Modal>

      <Modal open={!!editing} onClose={() => setEditingId(null)}
        title={`Edit credential: ${editing?.label ?? ''}`}>
        {editing && (
          <AddApiKeyForm mode="edit"
            defaults={{
              platform: editing.platform,
              environment: editing.environment,
              label: editing.label,
              appId: editing.appId,
              secretRef: editing.secretRef,
              scopes: editing.scopes?.join(', '),
            }}
            onDone={() => setEditingId(null)}
            onSubmit={(v) => updateMut.mutate({ id: editing.id, v })} />
        )}
      </Modal>
    </div>
  );
}
