'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { TextField, SelectField, TextAreaField } from '@/components/ui/Field';

const schema = z.object({
  name:   z.string().min(3, 'Minimal 3 karakter'),
  type:   z.string().min(2, 'Masukkan tipe (keyword, regex, ai_classifier, dll)'),
  action: z.enum(['warn', 'block', 'review']),
  state:  z.enum(['draft', 'active', 'disabled']),
  notes:  z.string().optional(),
});
export type RuleValues = z.infer<typeof schema>;

export function AddRuleForm({ onDone, onSubmit: onSubmitProp, defaults, mode = 'add' }: {
  onDone: () => void;
  onSubmit?: (v: RuleValues) => void;
  defaults?: Partial<RuleValues>;
  mode?: 'add' | 'edit';
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RuleValues>({
    resolver: zodResolver(schema),
    defaultValues: { action: 'review', state: 'active', type: 'keyword', ...defaults },
  });

  const submit = handleSubmit(async (v) => {
    onSubmitProp?.(v);
    toast.success(mode === 'edit' ? `Rule "${v.name}" diperbarui` : `Rule "${v.name}" ditambahkan`);
    onDone();
  });

  return (
    <form onSubmit={submit} className="space-y-4">
      <TextField label="Rule name" placeholder="e.g. Hide spam comments"
        error={errors.name?.message} {...register('name')} />
      <TextField label="Type" placeholder="keyword, regex, ai_classifier"
        hint="Kategori rule (bebas string)" error={errors.type?.message} {...register('type')} />
      <SelectField label="Action" error={errors.action?.message}
        options={[
          { value: 'warn',   label: 'Warn (flag only)' },
          { value: 'review', label: 'Hold for review' },
          { value: 'block',  label: 'Block / hide' },
        ]} {...register('action')} />
      <SelectField label="State" error={errors.state?.message}
        options={[
          { value: 'draft',    label: 'Draft' },
          { value: 'active',   label: 'Active' },
          { value: 'disabled', label: 'Disabled' },
        ]} {...register('state')} />
      <TextAreaField label="Notes (optional)" rows={3} placeholder="Catatan internal…"
        error={errors.notes?.message} {...register('notes')} />

      <div className="flex items-center justify-end gap-3 pt-2">
        <button type="button" onClick={onDone}
          className="h-10 px-4 border border-gray-200 rounded-lg text-sm font-semibold bg-white hover:bg-gray-50">
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting}
          className="h-10 px-5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60">
          {isSubmitting ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Add rule'}
        </button>
      </div>
    </form>
  );
}
