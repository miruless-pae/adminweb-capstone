'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { TextField, SelectField } from '@/components/ui/Field';

const schema = z.object({
  name:     z.string().min(2, 'Minimal 2 karakter'),
  email:    z.string().email('Format email tidak valid'),
  password: z.string().min(8, 'Minimal 8 karakter').optional().or(z.literal('')),
  role:     z.enum(['admin', 'user']),
});
export type AdminValues = z.infer<typeof schema>;

export function InviteAdminForm({ onDone, onSubmit: onSubmitProp, defaults, mode = 'add' }: {
  onDone: () => void;
  onSubmit?: (v: AdminValues) => void;
  defaults?: Partial<AdminValues>;
  mode?: 'add' | 'edit';
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AdminValues>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'admin', ...defaults },
  });

  const submit = handleSubmit(async (v) => {
    if (mode === 'add' && (!v.password || v.password.length < 8)) {
      toast.error('Password admin minimal 8 karakter');
      return;
    }
    onSubmitProp?.(v);
    onDone();
  });

  return (
    <form onSubmit={submit} className="space-y-4">
      <TextField label="Full name" placeholder="e.g. Sari Wijaya"
        error={errors.name?.message} {...register('name')} />
      <TextField label="Email address" type="email" placeholder="sari@vibr.app"
        hint={mode === 'edit' ? 'Email tidak bisa diubah' : 'Dipakai untuk login admin'}
        disabled={mode === 'edit'} error={errors.email?.message} {...register('email')} />
      {mode === 'add' && (
        <TextField label="Password" type="password" placeholder="Minimal 8 karakter"
          hint="Password awal — admin bisa ganti setelah login"
          error={errors.password?.message} {...register('password')} />
      )}
      <SelectField label="Role" error={errors.role?.message}
        options={[
          { value: 'admin', label: 'Admin — akses monitoring + settings' },
          { value: 'user',  label: 'User — tanpa akses admin' },
        ]} {...register('role')} />

      <div className="flex items-center justify-end gap-3 pt-2">
        <button type="button" onClick={onDone}
          className="h-10 px-4 border border-gray-200 rounded-lg text-sm font-semibold bg-white hover:bg-gray-50">
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting}
          className="h-10 px-5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60">
          {isSubmitting ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Create admin'}
        </button>
      </div>
    </form>
  );
}
