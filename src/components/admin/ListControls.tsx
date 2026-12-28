'use client';
// Kontrol daftar yang dipakai bersama halaman admin. Tidak boleh diekspor dari
// page.tsx: Next.js menolak export tambahan di sana saat build produksi.
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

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
