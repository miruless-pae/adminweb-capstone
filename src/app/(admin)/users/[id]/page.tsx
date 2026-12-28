'use client';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2, Mail, Shield, Calendar, LogIn } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { adminUsers } from '@/lib/api/admin/monitoring';
import { ApiError } from '@/lib/api/client';
import { StatusPill } from '@/components/admin/ListControls';
import { UserRole, UserStatus } from '@/types/admin';

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();

  const { data: user, isLoading, isError, error } = useQuery({
    queryKey: ['admin', 'users', id],
    queryFn: () => adminUsers.get(id),
    enabled: !!id,
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin', 'users'] });

  const toggleMut = useMutation({
    mutationFn: () => adminUsers.update(id, {
      status: user?.status === UserStatus.ACTIVE ? UserStatus.SUSPENDED : UserStatus.ACTIVE,
    }),
    onSuccess: () => { invalidate(); toast.success('Status updated'); },
    onError: (e: ApiError) => toast.error(e.message),
  });

  const removeMut = useMutation({
    mutationFn: () => adminUsers.remove(id),
    onSuccess: () => { invalidate(); toast.success('User deleted'); router.push('/users'); },
    onError: (e: ApiError) => toast.error(e.message),
  });

  if (isLoading) {
    return <div className="p-10 flex items-center justify-center text-gray-400"><Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading…</div>;
  }
  if (isError || !user) {
    return <div className="p-10 text-rose-600">{(error as ApiError)?.message ?? 'User not found'}</div>;
  }

  return (
    <div className="p-10">
      <Link href="/users" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Users
      </Link>

      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">{user.name}</h1>
          <p className="text-sm text-gray-500 mt-1 font-mono">{user.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => {
            if (window.confirm(`${user.status === UserStatus.ACTIVE ? 'Suspend' : 'Activate'} ${user.name}?`)) {
              toggleMut.mutate();
            }
          }} className="h-10 px-4 border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-50">
            {user.status === UserStatus.ACTIVE ? 'Suspend' : 'Activate'}
          </button>
          <button onClick={() => {
            if (window.confirm(`Delete ${user.name}? (soft-delete, recoverable)`)) removeMut.mutate();
          }} className="h-10 px-4 bg-rose-600 text-white rounded-lg text-sm font-semibold hover:bg-rose-700">
            Delete user
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Account info</h2>
          <div className="space-y-3 text-sm">
            <InfoRow icon={Mail} label="Email" value={user.email} />
            <InfoRow icon={Shield} label="Role">
              <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                user.role === UserRole.ADMIN ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'
              }`}>{user.role}</span>
            </InfoRow>
            <InfoRow icon={Shield} label="Status"><StatusPill status={user.status} /></InfoRow>
            <InfoRow icon={LogIn} label="Auth provider" value={user.authProvider ?? 'local'} />
            <InfoRow icon={Calendar} label="Joined" value={new Date(user.createdAt).toLocaleString()} />
            <InfoRow icon={Calendar} label="Last login" value={user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'} />
            {user.deletedAt && <InfoRow icon={Calendar} label="Deleted at" value={new Date(user.deletedAt).toLocaleString()} />}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Brands ({user.brands?.length ?? 0})</h2>
          {(!user.brands || user.brands.length === 0) ? (
            <div className="text-sm text-gray-400 py-4 text-center">No brands yet.</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {user.brands.map((b) => (
                <Link key={b.id} href={`/brands/${b.id}`}
                  className="block py-3 hover:bg-gray-50 -mx-2 px-2 rounded">
                  <div className="font-medium text-sm">{b.name}</div>
                  <div className="text-xs text-gray-500">{b.industry ?? '—'}</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value, children }: {
  icon: React.ComponentType<{ className?: string }>;
  label: string; value?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="w-4 h-4 text-gray-400" />
      <span className="text-gray-500 w-32">{label}</span>
      {children ?? <span className="text-gray-900 font-medium">{value}</span>}
    </div>
  );
}
