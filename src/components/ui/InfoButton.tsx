'use client';
import { toast } from 'sonner';

/**
 * Tombol placeholder yang belum punya action backend tapi harus memberi
 * feedback visible (pop up toast + tahu belum di-wire).
 */
export function InfoButton({
  children,
  className = '',
  message,
  type = 'info',
}: {
  children: React.ReactNode;
  className?: string;
  message: string;
  type?: 'info' | 'success' | 'warning';
}) {
  return (
    <button
      type="button"
      onClick={() => {
        if (type === 'success') toast.success(message);
        else if (type === 'warning') toast.warning(message);
        else toast.info(message);
      }}
      className={className}
    >
      {children}
    </button>
  );
}
