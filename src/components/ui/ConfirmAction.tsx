'use client';
import { toast } from 'sonner';

/**
 * Wrap tombol destruktif / sensitif biar konfirmasi dulu via window.confirm
 * dan dapat toast setelah berhasil. Untuk UX yang lebih canggih nanti ganti
 * dengan shadcn Dialog.
 */
export function ConfirmAction({
  message,
  successMessage,
  children,
  className = '',
  onConfirm,
}: {
  message: string;
  successMessage?: string;
  children: React.ReactNode;
  className?: string;
  onConfirm?: () => void | Promise<void>;
}) {
  const handle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm(message)) return;
    try {
      await onConfirm?.();
      if (successMessage) toast.success(successMessage);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Action failed');
    }
  };

  return (
    <button type="button" onClick={handle} className={className}>
      {children}
    </button>
  );
}
