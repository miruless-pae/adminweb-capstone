'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { TextField, SelectField, TextAreaField } from '@/components/ui/Field';

const schema = z.object({
  identifier: z.string().min(2, 'Minimum 2 karakter').regex(/^[a-z0-9-]+$/, 'Huruf kecil, angka, dan tanda - saja'),
  provider:   z.enum(['OpenAI', 'Anthropic', 'Replicate', 'Groq', 'HuggingFace', 'Custom']),
  useCase:    z.string().min(3, 'Jelaskan use case'),
  costPer1k:  z.coerce.number().min(0, 'Tidak boleh negatif'),
  notes:      z.string().optional(),
});
export type AddModelValues = z.infer<typeof schema>;

export function AddModelForm({ onDone, onSubmit: onSubmitProp, defaults, mode = 'add' }: {
  onDone: () => void;
  onSubmit?: (v: AddModelValues) => void;
  defaults?: Partial<AddModelValues>;
  mode?: 'add' | 'edit';
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AddModelValues>({
    resolver: zodResolver(schema),
    defaultValues: { provider: 'OpenAI', costPer1k: 0, ...defaults },
  });

  const submit = handleSubmit(async (values) => {
    await new Promise((r) => setTimeout(r, 300));
    onSubmitProp?.(values);
    toast.success(mode === 'edit' ? `Model "${values.identifier}" diperbarui` : `Model "${values.identifier}" ditambahkan`);
    onDone();
  });

  return (
    <form onSubmit={submit} className="space-y-4">
      <TextField label="Identifier" placeholder="e.g. gpt-4o-mini"
        hint="Huruf kecil, angka, tanda - saja" error={errors.identifier?.message}
        disabled={mode === 'edit'} {...register('identifier')} />

      <SelectField label="Provider" error={errors.provider?.message}
        options={[
          { value: 'OpenAI', label: 'OpenAI' },
          { value: 'Anthropic', label: 'Anthropic' },
          { value: 'Replicate', label: 'Replicate' },
          { value: 'Groq', label: 'Groq' },
          { value: 'HuggingFace', label: 'HuggingFace' },
          { value: 'Custom', label: 'Custom' },
        ]} {...register('provider')} />

      <TextField label="Use case" placeholder="e.g. Caption generation"
        error={errors.useCase?.message} {...register('useCase')} />

      <TextField label="Cost per 1K tokens (USD)" type="number" step="0.001" placeholder="0.003"
        error={errors.costPer1k?.message} {...register('costPer1k')} />

      <TextAreaField label="Notes (optional)" rows={3} placeholder="Kapan model ini dipakai…"
        error={errors.notes?.message} {...register('notes')} />

      <div className="flex items-center justify-end gap-3 pt-2">
        <button type="button" onClick={onDone}
          className="h-10 px-4 border border-gray-200 rounded-lg text-sm font-semibold bg-white hover:bg-gray-50">
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting}
          className="h-10 px-5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60">
          {isSubmitting ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Add model'}
        </button>
      </div>
    </form>
  );
}
