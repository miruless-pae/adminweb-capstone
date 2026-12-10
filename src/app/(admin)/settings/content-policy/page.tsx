'use client';
import { useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Toggle } from '@/components/ui/Toggle';
import { ConfirmAction } from '@/components/ui/ConfirmAction';
import { Modal } from '@/components/ui/Modal';
import { AddRuleForm, type RuleValues } from '@/components/forms/AddRuleForm';
import { contentRules } from '@/lib/api/admin/content-rules';
import { type ContentRule, RuleState, ContentRuleAction } from '@/types/admin';
import { ApiError } from '@/lib/api/client';

const QK = ['admin', 'content-rules'] as const;

const sentiments = [
  { label: 'Positive', color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500', range: '>= 0.65' },
  { label: 'Neutral',  color: 'bg-gray-100 text-gray-600',       dot: 'bg-gray-400',    range: '0.35 – 0.65' },
  { label: 'Question', color: 'bg-indigo-100 text-indigo-700',   dot: 'bg-indigo-500',  range: 'contains ?' },
  { label: 'Negative', color: 'bg-rose-100 text-rose-700',       dot: 'bg-rose-500',    range: '< 0.35' },
];

function toDto(v: RuleValues): Partial<ContentRule> {
  return {
    name: v.name, type: v.type,
    action: v.action as ContentRuleAction,
    state: v.state as RuleState,
    notes: v.notes ?? null,
  };
}

export default function ContentPolicyPage() {
  const qc = useQueryClient();
  const [addOpen, setAddOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { data: rules = [], isLoading, isError, error } = useQuery({
    queryKey: QK,
    queryFn: contentRules.list,
  });
  const editing = rules.find((r) => r.id === editingId);
  const invalidate = () => qc.invalidateQueries({ queryKey: QK });

  const createMut = useMutation({
    mutationFn: (v: RuleValues) => contentRules.create(toDto(v)),
    onSuccess: () => invalidate(),
    onError: (e: ApiError) => toast.error(e.message),
  });
  const updateMut = useMutation({
    mutationFn: ({ id, v }: { id: string; v: RuleValues }) => contentRules.update(id, toDto(v)),
    onSuccess: () => invalidate(),
    onError: (e: ApiError) => toast.error(e.message),
  });
  const toggleMut = useMutation({
    mutationFn: (r: ContentRule) => contentRules.update(r.id, {
      state: r.state === RuleState.ACTIVE ? RuleState.DISABLED : RuleState.ACTIVE,
    }),
    onSuccess: () => invalidate(),
    onError: (e: ApiError) => toast.error(e.message),
  });
  const removeMut = useMutation({
    mutationFn: (id: string) => contentRules.remove(id),
    onSuccess: (_d, id) => {
      invalidate();
      const r = rules.find((x) => x.id === id);
      toast.success(`${r?.name ?? 'Rule'} dihapus`);
    },
    onError: (e: ApiError) => toast.error(e.message),
  });

  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold">Content Policy</h1>
      <p className="text-sm text-gray-500 mt-1 mb-6">Moderation rules, blocklists, and sentiment thresholds.</p>

      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold">Auto-moderation rules</h2>
            <p className="text-sm text-gray-500 mt-1">
              Live dari <code className="font-mono text-xs">/api/admin/content-rules</code>.
            </p>
          </div>
          <button type="button" onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-2 h-10 px-4 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700">
            <Plus className="w-4 h-4" /> Add rule
          </button>
        </div>

        {isLoading && (
          <div className="py-16 flex items-center justify-center text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading rules…
          </div>
        )}
        {isError && (
          <div className="py-10 text-center text-sm text-rose-600">
            Gagal memuat: {(error as ApiError)?.message ?? 'Unknown error'}
          </div>
        )}
        {!isLoading && !isError && (
          <div className="divide-y divide-gray-100">
            {rules.length === 0 && (
              <div className="py-10 text-center text-sm text-gray-400">Belum ada rule.</div>
            )}
            {rules.map((r) => (
              <div key={r.id} className="flex items-start justify-between py-5 gap-6">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-semibold">{r.name}</span>
                    <span className="inline-block px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-xs font-medium">{r.type}</span>
                    <span className="inline-block px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-medium">{r.action}</span>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                      r.state === RuleState.ACTIVE ? 'bg-emerald-100 text-emerald-700'
                      : r.state === RuleState.DRAFT ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'
                    }`}>{r.state}</span>
                  </div>
                  {r.notes && <div className="text-sm text-gray-500">{r.notes}</div>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Toggle defaultOn={r.state === RuleState.ACTIVE} label={r.name}
                    onChange={() => toggleMut.mutate(r)} toastOnChange={false} />
                  <button type="button" onClick={() => setEditingId(r.id)}
                    className="h-9 px-3 border border-gray-200 rounded-lg text-xs font-semibold hover:bg-gray-50">Edit</button>
                  <ConfirmAction message={`Delete rule "${r.name}"?`} successMessage={`${r.name} deleted`}
                    onConfirm={() => removeMut.mutate(r.id)}
                    className="h-9 px-3 border border-rose-200 text-rose-600 rounded-lg text-xs font-semibold hover:bg-rose-50">Delete</ConfirmAction>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1">Sentiment thresholds</h2>
        <p className="text-sm text-gray-500 mb-5">Score ranges that decide how comments are labeled by the LLM.</p>
        <div className="divide-y divide-gray-100">
          {sentiments.map((s) => (
            <div key={s.label} className="flex items-center justify-between py-4">
              <div className="flex items-center gap-8 w-full max-w-md">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${s.color}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                  {s.label}
                </span>
                <span className="text-sm font-mono text-gray-700">{s.range}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)}
        title="Add auto-moderation rule" description="POST /admin/content-rules.">
        <AddRuleForm onDone={() => setAddOpen(false)}
          onSubmit={(v) => createMut.mutate(v)} />
      </Modal>

      <Modal open={!!editing} onClose={() => setEditingId(null)}
        title={`Edit rule: ${editing?.name ?? ''}`}>
        {editing && (
          <AddRuleForm mode="edit"
            defaults={{
              name: editing.name, type: editing.type,
              action: editing.action, state: editing.state,
              notes: editing.notes ?? undefined,
            }}
            onDone={() => setEditingId(null)}
            onSubmit={(v) => updateMut.mutate({ id: editing.id, v })} />
        )}
      </Modal>
    </div>
  );
}
