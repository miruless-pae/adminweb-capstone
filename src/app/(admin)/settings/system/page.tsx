'use client';
import { useState } from 'react';
import { Plus, AlertTriangle, Loader2 } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Toggle } from '@/components/ui/Toggle';
import { ConfirmAction } from '@/components/ui/ConfirmAction';
import { Modal } from '@/components/ui/Modal';
import { AddFlagForm, type FlagValues } from '@/components/forms/AddFlagForm';
import { SelectField } from '@/components/ui/Field';
import { featureFlags } from '@/lib/api/admin/feature-flags';
import { type FeatureFlag, FeatureFlagState } from '@/types/admin';
import { ApiError } from '@/lib/api/client';

const QK = ['admin', 'feature-flags'] as const;

const backups = [
  { when: 'Today · 03:00',                   size: '4.6 GB',  status: 'Success', clr: 'bg-emerald-100 text-emerald-700' },
  { when: 'Yesterday · 03:00',               size: '4.5 GB',  status: 'Success', clr: 'bg-emerald-100 text-emerald-700' },
  { when: '2 days ago · 03:00',              size: '4.5 GB',  status: 'Success', clr: 'bg-emerald-100 text-emerald-700' },
  { when: 'Next scheduled · tomorrow 03:00', size: '~4.6 GB', status: 'Pending', clr: 'bg-amber-100 text-amber-700' },
];

function toDto(v: FlagValues): Partial<FeatureFlag> {
  return {
    key: v.key, label: v.label,
    description: v.description ?? null,
    state: v.state as FeatureFlagState,
    rolloutPercent: v.rolloutPercent,
  };
}

const badgeClr = (s: FeatureFlagState) =>
  s === FeatureFlagState.ON ? 'bg-emerald-100 text-emerald-700'
  : s === FeatureFlagState.PARTIAL ? 'bg-indigo-100 text-indigo-700'
  : 'bg-gray-100 text-gray-600';

export default function SystemPage() {
  const qc = useQueryClient();
  const [addFlagOpen, setAddFlagOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [backupFreq, setBackupFreq] = useState('daily');
  const [editingId, setEditingId] = useState<string | null>(null);

  const { data: flags = [], isLoading, isError, error } = useQuery({
    queryKey: QK,
    queryFn: featureFlags.list,
  });
  const editing = flags.find((f) => f.id === editingId);
  const invalidate = () => qc.invalidateQueries({ queryKey: QK });

  const createMut = useMutation({
    mutationFn: (v: FlagValues) => featureFlags.create(toDto(v)),
    onSuccess: () => invalidate(),
    onError: (e: ApiError) => toast.error(e.message),
  });
  const updateMut = useMutation({
    mutationFn: ({ id, v }: { id: string; v: FlagValues }) => featureFlags.update(id, toDto(v)),
    onSuccess: () => invalidate(),
    onError: (e: ApiError) => toast.error(e.message),
  });
  const toggleMut = useMutation({
    mutationFn: (f: FeatureFlag) => featureFlags.update(f.id, {
      state: f.state === FeatureFlagState.ON ? FeatureFlagState.OFF : FeatureFlagState.ON,
    }),
    onSuccess: () => invalidate(),
    onError: (e: ApiError) => toast.error(e.message),
  });
  const removeMut = useMutation({
    mutationFn: (id: string) => featureFlags.remove(id),
    onSuccess: (_d, id) => {
      invalidate();
      const f = flags.find((x) => x.id === id);
      toast.success(`${f?.key ?? 'Flag'} dihapus`);
    },
    onError: (e: ApiError) => toast.error(e.message),
  });

  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold">System</h1>
      <p className="text-sm text-gray-500 mt-1 mb-6">Maintenance, feature flags, storage, and backups.</p>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-6 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-amber-100 rounded-lg grid place-items-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <div className="text-amber-700 font-bold">Maintenance mode</div>
            <div className="text-sm text-gray-700 mt-1">
              When enabled, user logins are blocked and a banner is shown across the app. Admin access is unaffected.
            </div>
          </div>
        </div>
        <Toggle defaultOn={false} label="Maintenance mode" />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold">Feature flags</h2>
            <p className="text-sm text-gray-500 mt-1">
              Live dari <code className="font-mono text-xs">/api/admin/feature-flags</code>.
            </p>
          </div>
          <button type="button" onClick={() => setAddFlagOpen(true)}
            className="inline-flex items-center gap-2 h-10 px-4 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700">
            <Plus className="w-4 h-4" /> Add flag
          </button>
        </div>

        {isLoading && (
          <div className="py-16 flex items-center justify-center text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading flags…
          </div>
        )}
        {isError && (
          <div className="py-10 text-center text-sm text-rose-600">
            Gagal memuat: {(error as ApiError)?.message ?? 'Unknown error'}
          </div>
        )}

        {!isLoading && !isError && (
          <div className="divide-y divide-gray-100">
            {flags.length === 0 && (
              <div className="py-10 text-center text-sm text-gray-400">Belum ada flag.</div>
            )}
            {flags.map((f) => (
              <div key={f.id} className="flex items-center justify-between py-4 gap-6">
                <div className="min-w-0">
                  <div className="font-mono font-semibold text-indigo-600">{f.key}</div>
                  <div className="text-sm text-gray-700 font-medium mt-0.5">{f.label}</div>
                  {f.description && <div className="text-sm text-gray-500 mt-0.5">{f.description}</div>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm text-gray-500 mr-2">{f.rolloutPercent}% rollout</span>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${badgeClr(f.state)}`}>
                    {f.state !== FeatureFlagState.OFF && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
                    {f.state}
                  </span>
                  <Toggle defaultOn={f.state === FeatureFlagState.ON} label={f.key}
                    onChange={() => toggleMut.mutate(f)} toastOnChange={false} />
                  <button type="button" onClick={() => setEditingId(f.id)}
                    className="h-9 px-3 border border-gray-200 rounded-lg text-xs font-semibold hover:bg-gray-50">Edit</button>
                  <ConfirmAction message={`Delete flag "${f.key}"?`} successMessage={`${f.key} deleted`}
                    onConfirm={() => removeMut.mutate(f.id)}
                    className="h-9 px-3 border border-rose-200 text-rose-600 rounded-lg text-xs font-semibold hover:bg-rose-50">Delete</ConfirmAction>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold">Storage</h3>
          <p className="text-sm text-gray-500 mt-1 mb-5">Media assets across all brand libraries.</p>
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <div className="text-4xl font-bold">4.8 GB</div>
              <div className="text-sm text-gray-500 mt-1">of 20 GB used</div>
            </div>
            <span className="inline-block px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-medium">24% used</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-5">
            <div className="h-full bg-indigo-600 rounded-full" style={{ width: '24%' }} />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold">Backups</h3>
          <p className="text-sm text-gray-500 mt-1 mb-5">Automated snapshots of the database and media.</p>
          <div className="divide-y divide-gray-100">
            {backups.map((b, i) => (
              <div key={i} className="flex items-center justify-between py-3">
                <div>
                  <div className="font-semibold text-sm">{b.when}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{b.size}</div>
                </div>
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${b.clr}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  {b.status}
                </span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <div>
              <div className="text-sm font-semibold">Backup schedule</div>
              <div className="text-xs text-gray-500">Daily at 03:00 WIB · retain 30 days</div>
            </div>
            <button type="button" onClick={() => setBackupOpen(true)}
              className="h-9 px-4 border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-50">Change</button>
          </div>
        </div>
      </div>

      <Modal open={addFlagOpen} onClose={() => setAddFlagOpen(false)}
        title="Add feature flag" description="POST /admin/feature-flags.">
        <AddFlagForm onDone={() => setAddFlagOpen(false)}
          onSubmit={(v) => createMut.mutate(v)} />
      </Modal>

      <Modal open={!!editing} onClose={() => setEditingId(null)}
        title={`Edit flag: ${editing?.key ?? ''}`}>
        {editing && (
          <AddFlagForm mode="edit"
            defaults={{
              key: editing.key, label: editing.label,
              description: editing.description ?? undefined,
              state: editing.state, rolloutPercent: editing.rolloutPercent,
            }}
            onDone={() => setEditingId(null)}
            onSubmit={(v) => updateMut.mutate({ id: editing.id, v })} />
        )}
      </Modal>

      <Modal open={backupOpen} onClose={() => setBackupOpen(false)}
        title="Change backup schedule" description="Mock — belum nyambung ke scheduler backend.">
        <div className="space-y-4">
          <SelectField label="Frequency" value={backupFreq}
            onChange={(e) => setBackupFreq(e.target.value)}
            options={[
              { value: 'hourly',  label: 'Every hour (high storage)' },
              { value: 'daily',   label: 'Daily at 03:00 WIB' },
              { value: 'weekly',  label: 'Weekly on Sunday 03:00' },
              { value: 'monthly', label: 'Monthly on 1st, 03:00' },
            ]} />
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={() => setBackupOpen(false)}
              className="h-10 px-4 border border-gray-200 rounded-lg text-sm font-semibold bg-white hover:bg-gray-50">
              Cancel
            </button>
            <button type="button"
              onClick={() => { toast.success(`Backup schedule: ${backupFreq}`); setBackupOpen(false); }}
              className="h-10 px-5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700">
              Save schedule
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
