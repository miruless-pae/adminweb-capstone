'use client';
import { useState } from 'react';
import { Plus, Loader2, Bell } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Toggle } from '@/components/ui/Toggle';
import { ConfirmAction } from '@/components/ui/ConfirmAction';
import { Modal } from '@/components/ui/Modal';
import { TextField, SelectField, TextAreaField } from '@/components/ui/Field';
import { alertRules } from '@/lib/api/admin/alert-rules';
import { type AlertRule, AlertChannel, RuleState } from '@/types/admin';
import { ApiError } from '@/lib/api/client';

const QK = ['admin', 'alert-rules'] as const;

const schema = z.object({
  name:            z.string().min(3, 'Min 3 karakter'),
  event:           z.string().min(2, 'Nama event, mis. "post_failed"'),
  channel:         z.enum(['email', 'slack', 'webhook', 'inapp']),
  priority:        z.enum(['low', 'medium', 'high', 'critical']),
  state:           z.enum(['draft', 'active', 'disabled']),
  target:          z.string().optional(),
  condition:       z.string().optional(),
  debounceMinutes: z.coerce.number().min(0).max(1440).optional(),
  notes:           z.string().optional(),
});
type RuleValues = z.infer<typeof schema>;

function toDto(v: RuleValues): Partial<AlertRule> {
  return {
    name: v.name, event: v.event,
    channel: v.channel as AlertChannel,
    state: v.state as RuleState,
    priority: v.priority,
    target: v.target || null,
    condition: v.condition || null,
    debounceMinutes: v.debounceMinutes ?? 0,
    notes: v.notes || null,
  };
}

const channelClr = (c: string) =>
  c === 'email' ? 'bg-indigo-100 text-indigo-700'
  : c === 'slack' ? 'bg-emerald-100 text-emerald-700'
  : c === 'webhook' ? 'bg-amber-100 text-amber-700'
  : 'bg-gray-100 text-gray-700';

const priorityClr = (p: string) =>
  p === 'critical' ? 'bg-rose-100 text-rose-700'
  : p === 'high' ? 'bg-amber-100 text-amber-700'
  : p === 'medium' ? 'bg-indigo-100 text-indigo-700'
  : 'bg-gray-100 text-gray-600';

export default function NotificationsPage() {
  const qc = useQueryClient();
  const [addOpen, setAddOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { data: rules = [], isLoading, isError, error } = useQuery({
    queryKey: QK,
    queryFn: alertRules.list,
  });
  const editing = rules.find((r) => r.id === editingId);
  const invalidate = () => qc.invalidateQueries({ queryKey: QK });

  const createMut = useMutation({
    mutationFn: (v: RuleValues) => alertRules.create(toDto(v)),
    onSuccess: () => { invalidate(); toast.success('Alert rule dibuat'); },
    onError: (e: ApiError) => toast.error(e.message),
  });
  const updateMut = useMutation({
    mutationFn: ({ id, v }: { id: string; v: RuleValues }) => alertRules.update(id, toDto(v)),
    onSuccess: () => { invalidate(); toast.success('Alert rule diperbarui'); },
    onError: (e: ApiError) => toast.error(e.message),
  });
  const toggleMut = useMutation({
    mutationFn: (r: AlertRule) => alertRules.update(r.id, {
      state: r.state === RuleState.ACTIVE ? RuleState.DISABLED : RuleState.ACTIVE,
    }),
    onSuccess: () => invalidate(),
    onError: (e: ApiError) => toast.error(e.message),
  });
  const removeMut = useMutation({
    mutationFn: (id: string) => alertRules.remove(id),
    onSuccess: () => { invalidate(); toast.success('Rule dihapus'); },
    onError: (e: ApiError) => toast.error(e.message),
  });

  return (
    <div className="p-10">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2"><Bell className="w-7 h-7" /> Notifications</h1>
          <p className="text-sm text-gray-500 mt-1">
            Live dari <code className="font-mono text-xs">/api/admin/alert-rules</code>.
          </p>
        </div>
        <button type="button" onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-2 h-11 px-5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700">
          <Plus className="w-4 h-4" /> Add alert rule
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">Alert rules <span className="text-gray-400 font-normal text-sm">· {rules.length}</span></h2>
        </div>

        {isLoading && (
          <div className="py-16 flex items-center justify-center text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading rules…
          </div>
        )}
        {isError && (
          <div className="py-10 text-center text-sm text-rose-600">
            {(error as ApiError)?.message ?? 'Gagal memuat.'}
          </div>
        )}

        {!isLoading && !isError && (
          <>
            {rules.length === 0 && (
              <div className="py-10 text-center text-sm text-gray-400">Belum ada alert rule.</div>
            )}
            <div className="divide-y divide-gray-100">
              {rules.map((r) => (
                <div key={r.id} className="flex items-start justify-between py-5 px-6 gap-6">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-semibold">{r.name}</span>
                      <span className="text-xs font-mono text-gray-500">({r.event})</span>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${channelClr(r.channel)}`}>
                        {r.channel}
                      </span>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${priorityClr(r.priority)}`}>
                        {r.priority}
                      </span>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                        r.state === RuleState.ACTIVE ? 'bg-emerald-100 text-emerald-700'
                        : r.state === RuleState.DRAFT ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'
                      }`}>{r.state}</span>
                    </div>
                    {r.target && <div className="text-xs text-gray-500 mt-1">Target: <code className="font-mono">{r.target}</code></div>}
                    {r.condition && <div className="text-xs text-gray-500 mt-1">When: {r.condition}</div>}
                    {r.notes && <div className="text-xs text-gray-400 mt-1">{r.notes}</div>}
                    <div className="text-xs text-gray-400 mt-1">Debounce: {r.debounceMinutes ?? 0} min</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Toggle defaultOn={r.state === RuleState.ACTIVE} label={r.name}
                      onChange={() => toggleMut.mutate(r)} toastOnChange={false} />
                    <button type="button" onClick={() => setEditingId(r.id)}
                      className="h-9 px-3 border border-gray-200 rounded-lg text-xs font-semibold hover:bg-gray-50">Edit</button>
                    <ConfirmAction message={`Delete alert rule "${r.name}"?`} successMessage={`${r.name} deleted`}
                      onConfirm={() => removeMut.mutate(r.id)}
                      className="h-9 px-3 border border-rose-200 text-rose-600 rounded-lg text-xs font-semibold hover:bg-rose-50">Delete</ConfirmAction>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)}
        title="Add alert rule" description="POST /admin/alert-rules.">
        <RuleForm onDone={() => setAddOpen(false)} onSubmit={(v) => createMut.mutate(v)} />
      </Modal>

      <Modal open={!!editing} onClose={() => setEditingId(null)}
        title={`Edit rule: ${editing?.name ?? ''}`}>
        {editing && (
          <RuleForm mode="edit"
            defaults={{
              name: editing.name, event: editing.event,
              channel: editing.channel, state: editing.state,
              priority: (editing.priority as RuleValues['priority']) ?? 'medium',
              target: editing.target ?? '',
              condition: editing.condition ?? '',
              debounceMinutes: editing.debounceMinutes ?? 0,
              notes: editing.notes ?? '',
            }}
            onDone={() => setEditingId(null)}
            onSubmit={(v) => updateMut.mutate({ id: editing.id, v })} />
        )}
      </Modal>
    </div>
  );
}

function RuleForm({ onDone, onSubmit, defaults, mode = 'add' }: {
  onDone: () => void;
  onSubmit: (v: RuleValues) => void;
  defaults?: Partial<RuleValues>;
  mode?: 'add' | 'edit';
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RuleValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      channel: 'inapp', state: 'active', priority: 'medium',
      debounceMinutes: 5, ...defaults,
    },
  });
  const submit = handleSubmit((v) => { onSubmit(v); onDone(); });
  return (
    <form onSubmit={submit} className="space-y-4">
      <TextField label="Rule name" placeholder="e.g. Post failed to publish"
        error={errors.name?.message} {...register('name')} />
      <TextField label="Event key" placeholder="post_failed, ai_job_failed, …"
        hint="Nama event internal" error={errors.event?.message} {...register('event')} />
      <div className="grid grid-cols-2 gap-4">
        <SelectField label="Channel" error={errors.channel?.message}
          options={[
            { value: 'inapp',   label: 'In-app' },
            { value: 'email',   label: 'Email' },
            { value: 'slack',   label: 'Slack' },
            { value: 'webhook', label: 'Webhook' },
          ]} {...register('channel')} />
        <SelectField label="Priority" error={errors.priority?.message}
          options={[
            { value: 'low',      label: 'Low' },
            { value: 'medium',   label: 'Medium' },
            { value: 'high',     label: 'High' },
            { value: 'critical', label: 'Critical' },
          ]} {...register('priority')} />
      </div>
      <TextField label="Target (optional)" placeholder="email / slack channel / webhook URL"
        error={errors.target?.message} {...register('target')} />
      <TextField label="Condition (optional)" placeholder="e.g. count > 5 in 10m"
        error={errors.condition?.message} {...register('condition')} />
      <div className="grid grid-cols-2 gap-4">
        <TextField label="Debounce (min)" type="number" min="0" max="1440"
          error={errors.debounceMinutes?.message} {...register('debounceMinutes')} />
        <SelectField label="State" error={errors.state?.message}
          options={[
            { value: 'draft',    label: 'Draft' },
            { value: 'active',   label: 'Active' },
            { value: 'disabled', label: 'Disabled' },
          ]} {...register('state')} />
      </div>
      <TextAreaField label="Notes (optional)" rows={2} {...register('notes')} />

      <div className="flex items-center justify-end gap-3 pt-2">
        <button type="button" onClick={onDone}
          className="h-10 px-4 border border-gray-200 rounded-lg text-sm font-semibold bg-white hover:bg-gray-50">
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting}
          className="h-10 px-5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60">
          {isSubmitting ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Create rule'}
        </button>
      </div>
    </form>
  );
}
