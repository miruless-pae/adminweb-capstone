'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { TextField, SelectField } from '@/components/ui/Field';

const schema = z.object({
  platform:    z.enum(['facebook', 'instagram', 'threads']),
  environment: z.enum(['production', 'staging', 'sandbox']),
  label:       z.string().min(2, 'Beri label untuk kredensial ini'),
  appId:       z.string().min(4, 'Minimal 4 karakter'),
  secretRef:   z.string().min(4, 'Minimal 4 karakter').max(255),
  scopes:      z.string().optional(),
});
export type ApiKeyValues = z.infer<typeof schema>;

export function AddApiKeyForm({ onDone, onSubmit: onSubmitProp, defaults, mode = 'add' }: {
  onDone: () => void;
  onSubmit?: (v: ApiKeyValues) => void;
  defaults?: Partial<ApiKeyValues>;
  mode?: 'add' | 'edit';
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ApiKeyValues>({
    resolver: zodResolver(schema),
    defaultValues: { platform: 'instagram', environment: 'sandbox', ...defaults },
  });

  const submit = handleSubmit(async (v) => {
    onSubmitProp?.(v);
    toast.success(mode === 'edit' ? `${v.platform} "${v.label}" diperbarui` : `Credential "${v.label}" untuk ${v.platform} ditambahkan`);
    onDone();
  });

  return (
    <form onSubmit={submit} className="space-y-4">
      <SelectField label="Platform" error={errors.platform?.message}
        disabled={mode === 'edit'}
        options={[
          { value: 'instagram', label: 'Instagram' },
          { value: 'facebook',  label: 'Facebook' },
          { value: 'threads',   label: 'Threads' },
        ]} {...register('platform')} />
      <TextField label="Label" placeholder="e.g. VIBR Studio production"
        error={errors.label?.message} {...register('label')} />
      <TextField label="App ID" placeholder="xxxxxxxxxxxx"
        hint="App ID / Client ID dari platform" error={errors.appId?.message} {...register('appId')} />
      <TextField label="Secret reference" placeholder="vault://platform/ig/prod"
        hint="Referensi secret di vault (bukan nilai mentah)"
        error={errors.secretRef?.message} {...register('secretRef')} />
      <SelectField label="Environment" error={errors.environment?.message}
        options={[
          { value: 'sandbox',    label: 'Sandbox' },
          { value: 'staging',    label: 'Staging' },
          { value: 'production', label: 'Production' },
        ]} {...register('environment')} />

      <div className="flex items-center justify-end gap-3 pt-2">
        <button type="button" onClick={onDone}
          className="h-10 px-4 border border-gray-200 rounded-lg text-sm font-semibold bg-white hover:bg-gray-50">
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting}
          className="h-10 px-5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60">
          {isSubmitting ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Save credential'}
        </button>
      </div>
    </form>
  );
}
