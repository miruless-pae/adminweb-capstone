'use client';
import { useState } from 'react';
import { toast } from 'sonner';

/**
 * Stateful toggle switch. Pakai `defaultOn` kalau cuma butuh local state;
 * pass `onChange` kalau mau sync ke backend atau parent state.
 */
export function Toggle({
  defaultOn = false,
  onChange,
  disabled = false,
  label,
  toastOnChange = true,
}: {
  defaultOn?: boolean;
  onChange?: (on: boolean) => void;
  disabled?: boolean;
  label?: string;
  toastOnChange?: boolean;
}) {
  const [on, setOn] = useState(defaultOn);

  const toggle = () => {
    if (disabled) return;
    const next = !on;
    setOn(next);
    onChange?.(next);
    if (toastOnChange && label) {
      toast.success(`${label} ${next ? 'enabled' : 'disabled'}`);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={disabled}
      aria-pressed={on}
      className={`relative inline-flex w-10 h-6 items-center rounded-full shrink-0 transition
        ${on ? 'bg-indigo-600' : 'bg-gray-200'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <span className={`inline-block w-4 h-4 bg-white rounded-full shadow transition-transform
        ${on ? 'translate-x-5' : 'translate-x-1'}`} />
    </button>
  );
}
