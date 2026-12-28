'use client';
import { useState } from 'react';
import { MoreHorizontal, Loader2 } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Tabs, Pagination, StatusPill } from '@/components/admin/ListControls';
import { ConfirmAction } from '@/components/ui/ConfirmAction';
import { Modal } from '@/components/ui/Modal';
import { InviteAdminForm, type AdminValues } from '@/components/forms/InviteAdminForm';
import { adminUsers, type AdminUser } from '@/lib/api/admin/monitoring';
import { ApiError } from '@/lib/api/client';
import { UserRole, UserStatus } from '@/types/admin';

const QK = ['admin', 'users'] as const;
const TABS = ['All admins', 'Active', 'Suspended'] as const;
type TabLabel = (typeof TABS)[number];

export default function AccessControlPage() {
  const qc = useQueryClient();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tab, setTab] = useState<TabLabel>('All admins');

  const { data, isLoading, isError, error } = useQuery({
    queryKey: QK,
    queryFn: () => adminUsers.list({ limit: 200 }),
  });
  // Filter: hanya user ber-role admin (list endpoint returns all users)
  const admins: AdminUser[] = (data?.items ?? []).filter((u) => u.role === UserRole.ADMIN);
  const editing = admins.find((a) => a.id === editingId);
  const invalidate = () => qc.invalidateQueries({ queryKey: QK });

  const inviteMut = useMutation({
    mutationFn: (v: AdminValues) => adminUsers.invite({
      name: v.name, email: v.email, password: v.password || undefined,
      role: v.role as UserRole,
    }),
    onSuccess: (u) => { invalidate(); toast.success(`Admin "${u.email}" dibuat`); },
    onError: (e: ApiError) => toast.error(e.message),
  });
  const updateMut = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: { status?: UserStatus; role?: UserRole } }) =>
      adminUsers.update(id, dto),
    onSuccess: () => invalidate(),
    onError: (e: ApiError) => toast.error(e.message),
  });
  const removeMut = useMutation({
    mutationFn: (id: string) => adminUsers.remove(id),
    onSuccess: () => { invalidate(); toast.success('Admin dihapus'); },
    onError: (e: ApiError) => toast.error(e.message),
  });

  const counts = {
    'All admins': admins.length,
    Active: admins.filter((a) => a.status === UserStatus.ACTIVE).length,
    Suspended: admins.filter((a) => a.status === UserStatus.SUSPENDED).length,
  };
  const filtered = admins.filter((a) =>
    tab === 'All admins' ||
    (tab === 'Active' && a.status === UserStatus.ACTIVE) ||
    (tab === 'Suspended' && a.status === UserStatus.SUSPENDED));

  return (
    <div className="p-10">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Access Control</h1>
          <p className="text-sm text-gray-500 mt-1">
            Live dari <code className="font-mono text-xs">/api/admin/users</code> (filter role=admin).
          </p>
        </div>
        <button type="button" onClick={() => setInviteOpen(true)}
          className="h-11 px-5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700">
          + Create admin
        </button>
      </div>

      <Tabs tabs={TABS.map((l) => [l, String(counts[l]), tab === l])}
        onSelect={(l) => setTab(l as TabLabel)} />

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">Admin accounts <span className="text-gray-400 font-normal text-sm">· {admins.length}</span></h2>
          <button className="text-gray-400 hover:text-gray-600"><MoreHorizontal className="w-5 h-5" /></button>
        </div>

        {isLoading && (
          <div className="py-16 flex items-center justify-center text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading admins…
          </div>
        )}
        {isError && (
          <div className="py-10 text-center text-sm text-rose-600">
            {(error as ApiError)?.message ?? 'Gagal memuat.'}
          </div>
        )}

        {!isLoading && !isError && (
          <>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-[11px] uppercase tracking-wider text-gray-400">
                <tr>
                  <th className="text-left py-3 px-6 font-medium">Name</th>
                  <th className="text-left py-3 px-6 font-medium">Email</th>
                  <th className="text-left py-3 px-6 font-medium">Status</th>
                  <th className="text-left py-3 px-6 font-medium">Provider</th>
                  <th className="text-left py-3 px-6 font-medium">Last login</th>
                  <th className="text-right py-3 px-6 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="py-10 text-center text-sm text-gray-400">
                    {admins.length === 0 ? 'Belum ada admin.' : 'No admins match filter.'}
                  </td></tr>
                )}
                {filtered.map((a) => {
                  const suspended = a.status === UserStatus.SUSPENDED;
                  return (
                    <tr key={a.id} className="border-t border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-6 font-medium">{a.name}</td>
                      <td className="py-4 px-6 text-gray-600">{a.email}</td>
                      <td className="py-4 px-6"><StatusPill status={a.status} /></td>
                      <td className="py-4 px-6 text-gray-600 capitalize">{a.authProvider ?? 'local'}</td>
                      <td className="py-4 px-6 text-gray-600">{a.lastLogin ? new Date(a.lastLogin).toLocaleString() : 'Never'}</td>
                      <td className="py-4 px-6 text-right">
                        <button onClick={() => updateMut.mutate({
                          id: a.id, dto: { status: suspended ? UserStatus.ACTIVE : UserStatus.SUSPENDED },
                        })} className="text-sm text-indigo-600 hover:underline mr-3">
                          {suspended ? 'Activate' : 'Suspend'}
                        </button>
                        <ConfirmAction message={`Delete admin "${a.email}"?`}
                          successMessage={`${a.email} deleted`}
                          onConfirm={() => removeMut.mutate(a.id)}
                          className="text-sm text-rose-600 hover:underline">
                          Delete
                        </ConfirmAction>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
              <span className="text-sm text-gray-500">Showing {filtered.length} of {admins.length}</span>
              <Pagination />
            </div>
          </>
        )}
      </div>

      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)}
        title="Create admin" description="POST /admin/users — buat akun admin baru.">
        <InviteAdminForm onDone={() => setInviteOpen(false)}
          onSubmit={(v) => inviteMut.mutate(v)} />
      </Modal>
    </div>
  );
}
