import { cn } from '@/lib/utils';

export function StatCard({
  label, value, delta, deltaDirection, icon,
}: {
  label: string;
  value: string | number;
  delta?: string;
  deltaDirection?: 'up' | 'down' | 'flat';
  icon?: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500">{label}</span>
        {icon && <span className="text-indigo-600">{icon}</span>}
      </div>
      <div className="text-3xl font-bold text-gray-900">{value}</div>
      {delta && (
        <div
          className={cn(
            'text-xs font-medium',
            deltaDirection === 'up' && 'text-emerald-600',
            deltaDirection === 'down' && 'text-rose-600',
            deltaDirection === 'flat' && 'text-gray-500',
          )}
        >
          {delta}
        </div>
      )}
    </div>
  );
}
