'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronDown, MoreHorizontal, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { FilterSelect } from '@/components/ui/FilterSelect';
import { adminUsers, type AdminUser } from '@/lib/api/admin/monitoring';
import { ApiError } from '@/lib/api/client';
import { UserRole, UserStatus } from '@/types/admin';

const QK = ['admin', 'users'] as const;
const USER_TABS = ['All users', 'Active', 'Suspended'] as const;
type UserTab = (typeof USER_TABS)[number];

export default function UsersPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<UserTab>('All users');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | UserStatus>('all');
  const [authFilter, setAuthFilter] = useState<'all' | 'google' | 'local'>('all');
  const [sortBy, setSortBy] = useState<'last' | 'name' | 'email'>('last');

  const { data, isLoading, isError, error } = useQuery({
    queryKey: [...QK, search],
    queryFn: () => adminUsers.list({ search: search || undefined, limit: 100 }),
  });
  const users = data?.items ?? [];

  const invalidate = () => qc.invalidateQueries({ queryKey: QK });

  const updateMut = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: { status?: UserStatus; role?: UserRole } }) =>
      adminUsers.update(id, dto),
    onSuccess: () => invalidate(),
    onError: (e: ApiError) => toast.error(e.message),
  });

  const removeMut = useMutation({
    mutationFn: (id: string) => adminUsers.remove(id),
    onSuccess: () => invalidate(),
    onError: (e: ApiError) => toast.error(e.message),
  });

  const counts = {
    'All users': users.length,
    Active: users.filter((u) => u.status === UserStatus.ACTIVE).length,
    Suspended: users.filter((u) => u.status === UserStatus.SUSPENDED).length,
  };

  const filtered = users
    .filter((u) =>
      (tab === 'All users' || (tab === 'Active' && u.status === UserStatus.ACTIVE)
        || (tab === 'Suspended' && u.status === UserStatus.SUSPENDED)) &&
      (statusFilter === 'all' || u.status === statusFilter) &&
      (authFilter === 'all' || (u.authProvider ?? 'local').toLowerCase() === authFilter))
    .slice()
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'email') return a.email.localeCompare(b.email);
      const la = a.lastLogin ? new Date(a.lastLogin).getTime() : 0;
      const lb = b.lastLogin ? new Date(b.lastLogin).getTime() : 0;
      return lb - la;
    });

  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold">Users</h1>
      <p className="text-sm text-gray-500 mt-1 mb-6">Live dari <code className="font-mono text-xs">/api/admin/users</code>.</p>

      <div className="flex items-center gap-3 mb-6">
        <div className="relative w-72">
          <input placeholder="Search name or email…" value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-3 pr-9 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <FilterSelect label="Status" value={statusFilter} onChange={(v) => setStatusFilter(v as typeof statusFilter)}
          options={[
            { value: 'all', label: 'All' },
            { value: UserStatus.ACTIVE, label: 'Active' },
            { value: UserStatus.SUSPENDED, label: 'Suspended' },
          ]} />
        <FilterSelect label="Auth" value={authFilter} onChange={(v) => setAuthFilter(v as typeof authFilter)}
          options={[
            { value: 'all', label: 'All providers' },
            { value: 'google', label: 'Google' },
            { value: 'local', label: 'Local' },
          ]} />
        <FilterSelect label="Sort" value={sortBy} onChange={(v) => setSortBy(v as typeof sortBy)}
          options={[
            { value: 'last', label: 'Last login' },
            { value: 'name', label: 'Name (A–Z)' },
            { value: 'email', label: 'Email (A–Z)' },
          ]} />
      </div>

      <Tabs tabs={USER_TABS.map((l) => [l, String(counts[l]), tab === l])}
        onSelect={(l) => setTab(l as UserTab)} />

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold">All users <span className="text-gray-400 font-normal text-sm">· {data?.total ?? 0}</span></h2>
          <button className="text-gray-400 hover:text-gray-600"><MoreHorizontal className="w-5 h-5" /></button>
        </div>

        {isLoading && (
          <div className="py-16 flex items-center justify-center text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading users…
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
                  <Th>User</Th><Th>Email</Th><Th>Status</Th><Th>Role</Th>
                  <Th>Auth provider</Th><Th>Last login</Th><Th>Actions</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="py-10 text-center text-sm text-gray-400">
                    {users.length === 0 ? 'Belum ada user.' : 'No users match filter.'}
                  </td></tr>
                )}
                {filtered.map((u) => (
                  <tr key={u.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6 font-medium">{u.name}</td>
                    <td className="py-4 px-6 text-gray-600">{u.email}</td>
                    <td className="py-4 px-6"><StatusPill status={u.status} /></td>
                    <td className="py-4 px-6">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                        u.role === UserRole.ADMIN ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'
                      }`}>{u.role}</span>
                    </td>
                    <td className="py-4 px-6 text-gray-600 capitalize">{u.authProvider ?? 'local'}</td>
                    <td className="py-4 px-6 text-gray-600">{formatDate(u.lastLogin)}</td>
                    <td className="py-4 px-6 text-gray-600">
                      <RowActions user={u}
                        onToggle={() => updateMut.mutate({
                          id: u.id,
                          dto: { status: u.status === UserStatus.ACTIVE ? UserStatus.SUSPENDED : UserStatus.ACTIVE },
                        })}
                        onDelete={() => removeMut.mutate(u.id)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
              <span className="text-sm text-gray-500">Showing {filtered.length} of {data?.total ?? users.length}</span>
              <Pagination />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function formatDate(iso: string | null) {
  if (!iso) return 'Never';
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  if (diff < 60_000) return 'Just now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} min ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} hr ago`;
  if (diff < 7 * 86_400_000) return `${Math.floor(diff / 86_400_000)} d ago`;
  return d.toLocaleDateString();
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="text-left py-3 px-6 font-medium">{children}</th>;
}

export function Tabs({ tabs, onSelect }: {
  tabs: [string, string, boolean][];
  onSelect?: (label: string) => void;
}) {
  return (
    <div className="flex items-center gap-8 border-b border-gray-200 mb-6">
      {tabs.map(([label, count, active]) => (
        <button key={label} type="button" onClick={() => onSelect?.(label)}
          className={`pb-3 text-sm font-medium border-b-2 -mb-px flex items-center gap-2 ${
            active ? 'text-indigo-600 border-indigo-600' : 'text-gray-500 border-transparent hover:text-gray-900'
          }`}>
          {label}<span className={`text-xs ${active ? 'text-gray-900 font-semibold' : 'text-gray-400'}`}>{count}</span>
        </button>
      ))}
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: 'bg-emerald-100 text-emerald-700', suspended: 'bg-rose-100 text-rose-700',
    Active: 'bg-emerald-100 text-emerald-700', Suspended: 'bg-rose-100 text-rose-700',
    connected: 'bg-emerald-100 text-emerald-700', expired: 'bg-amber-100 text-amber-700',
    disconnected: 'bg-rose-100 text-rose-700',
    published: 'bg-emerald-100 text-emerald-700',
    publishing: 'bg-amber-100 text-amber-700', draft: 'bg-gray-100 text-gray-600',
    failed: 'bg-rose-100 text-rose-700', scheduled: 'bg-indigo-100 text-indigo-700',
    completed: 'bg-emerald-100 text-emerald-700', pending: 'bg-amber-100 text-amber-700',
    processing: 'bg-amber-100 text-amber-700',
    positive: 'bg-emerald-100 text-emerald-700',
    negative: 'bg-rose-100 text-rose-700', question: 'bg-indigo-100 text-indigo-700',
    valid: 'bg-emerald-100 text-emerald-700', missing: 'bg-rose-100 text-rose-700',
  };
  return <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium capitalize ${map[status.toLowerCase()] ?? map[status] ?? 'bg-gray-100 text-gray-600'}`}>{status}</span>;
}

function RowActions({ user, onToggle, onDelete }: {
  user: AdminUser; onToggle: () => void; onDelete: () => void;
}) {
  const router = useRouter();
  const suspended = user.status === UserStatus.SUSPENDED;
  const toggleStatus = () => {
    if (!window.confirm(`${suspended ? 'Activate' : 'Suspend'} ${user.name}?`)) return;
    onToggle();
    toast.success(`${user.name} ${suspended ? 'activated' : 'suspended'}`);
  };
  const del = () => {
    if (!window.confirm(`Delete ${user.name}? This is a soft-delete (recoverable).`)) return;
    onDelete();
    toast.success(`${user.name} deleted`);
  };
  return (
    <span className="text-sm">
      <button onClick={() => router.push(`/users/${user.id}`)} className="text-indigo-600 hover:underline">View</button>
      <span className="mx-2 text-gray-300">·</span>
      <button onClick={toggleStatus} className="text-indigo-600 hover:underline">
        {suspended ? 'Activate' : 'Suspend'}
      </button>
      <span className="mx-2 text-gray-300">·</span>
      <button onClick={del} className="text-rose-600 hover:underline">Delete</button>
    </span>
  );
}

export function Pagination() {
  return (
    <div className="flex items-center gap-1 text-sm">
      <button className="w-8 h-8 grid place-items-center rounded hover:bg-gray-100"><ChevronLeft className="w-4 h-4" /></button>
      <button className="w-8 h-8 grid place-items-center rounded bg-indigo-50 text-indigo-600 font-semibold">1</button>
      <button className="w-8 h-8 grid place-items-center rounded hover:bg-gray-100"><ChevronRight className="w-4 h-4" /></button>
    </div>
  );
}

export function PageSelect({ label }: { label?: string }) {
  return (
    <div className="relative w-44">
      <input defaultValue={label} readOnly
        className="w-full h-10 pl-3 pr-9 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
    </div>
  );
}
