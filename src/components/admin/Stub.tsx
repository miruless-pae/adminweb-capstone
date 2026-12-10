import { PageHeader } from './PageHeader';

export function Stub({ title, endpoint }: { title: string; endpoint: string }) {
  return (
    <div className="p-8">
      <PageHeader title={title} subtitle={`Halaman ini belum di-implement. Wire ke endpoint: ${endpoint}`} />
      <div className="bg-white border border-dashed border-gray-300 rounded-xl p-12 text-center text-gray-400">
        <p className="text-sm">Stub — isi dengan tabel/chart sesuai design Figma.</p>
        <p className="text-xs mt-2">Lihat frame Figma "{title}" di file <code>udkAOrFPgW1A2MTokUvqFa</code>.</p>
      </div>
    </div>
  );
}
