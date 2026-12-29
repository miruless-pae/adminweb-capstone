'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { TextField, SelectField, TextAreaField } from '@/components/ui/Field';

const schema = z.object({
  key:            z.string().min(3, 'Min 3 karakter').regex(/^[a-z][a-z0-9_]*$/, 'Snake_case, mulai dengan huruf'),
  label:          z.string().min(3, 'Min 3 karakter'),
  description:    z.string().optional(),
  rolloutPercent: z.coerce.number().min(0).max(100),
  state:          z.enum(['off', 'partial', 'on']),
});
export type FlagValues = z.infer<typeof schema>;

export function AddFlagForm({ onDone, onSubmit: onSubmitProp, defaults, mode = 'add' }: {
  onDone: () => void;
  onSubmit?: (v: FlagValues) => void;
  defaults?: Partial<FlagValues>;
  mode?: 'add' | 'edit';
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FlagValues>({
    resolver: zodResolver(schema),
    defaultValues: { state: 'off', rolloutPercent: 0, ...defaults },
  });

  const submit = handleSubmit(async (v) => {
    onSubmitProp?.(v);
    toast.success(mode === 'edit' ? `Flag "${v.key}" diperbarui` : `Flag "${v.key}" ditambahkan`);
    onDone();
  });

  return (
    <form onSubmit={submit} className="space-y-4">
      <TextField label="Flag key" placeholder="e.g. ai_video_generation"
        hint="snake_case, huruf kecil + angka + _" error={errors.key?.message}
        disabled={mode === 'edit'} {...register('key')} />
      <TextField label="Label" placeholder="e.g. AI Video Generation"
        error={errors.label?.message} {...register('label')} />
      <TextAreaField label="Description" rows={3} placeholder="Fitur apa yang di-gate oleh flag ini…"
        error={errors.description?.message} {...register('description')} />
      <TextField label="Rollout %" type="number" min="0" max="100" placeholder="10"
        hint="Hanya dipakai saat State = Partial" error={errors.rolloutPercent?.message} {...register('rolloutPercent')} />
      <SelectField label="State" error={errors.state?.message}
        options={[
          { value: 'off',     label: 'Off (mati untuk semua user)' },
          { value: 'partial', label: 'Partial (rollout %)' },
          { value: 'on',      label: 'On (all users)' },
        ]} {...register('state')} />

      <div className="flex items-center justify-end gap-3 pt-2">
        <button type="button" onClick={onDone}
          className="h-10 px-4 border border-gray-200 rounded-lg text-sm font-semibold bg-white hover:bg-gray-50">
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting}
          className="h-10 px-5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60">
          {isSubmitting ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Add flag'}
        </button>
      </div>
    </form>
  );
}
