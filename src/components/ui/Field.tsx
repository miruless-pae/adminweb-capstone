'use client';
import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

type Common = { label: string; hint?: string; error?: string };

export const TextField = forwardRef<HTMLInputElement, Common & InputHTMLAttributes<HTMLInputElement>>(
  function TextField({ label, hint, error, className = '', ...rest }, ref) {
    return (
      <label className="block">
        <span className="block text-sm font-medium text-gray-700 mb-1.5">{label}</span>
        <input ref={ref} {...rest}
          className={`w-full h-10 px-3 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2
            ${error ? 'border-rose-300 focus:ring-rose-500' : 'border-gray-200 focus:ring-indigo-500'} ${className}`} />
        {error ? <p className="text-xs text-rose-600 mt-1">{error}</p>
               : hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
      </label>
    );
  }
);

export const SelectField = forwardRef<HTMLSelectElement, Common & SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string }[] }>(
  function SelectField({ label, hint, error, options, className = '', ...rest }, ref) {
    return (
      <label className="block">
        <span className="block text-sm font-medium text-gray-700 mb-1.5">{label}</span>
        <select ref={ref} {...rest}
          className={`w-full h-10 px-3 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2
            ${error ? 'border-rose-300 focus:ring-rose-500' : 'border-gray-200 focus:ring-indigo-500'} ${className}`}>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {error ? <p className="text-xs text-rose-600 mt-1">{error}</p>
               : hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
      </label>
    );
  }
);

export const TextAreaField = forwardRef<HTMLTextAreaElement, Common & TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function TextAreaField({ label, hint, error, className = '', ...rest }, ref) {
    return (
      <label className="block">
        <span className="block text-sm font-medium text-gray-700 mb-1.5">{label}</span>
        <textarea ref={ref} {...rest}
          className={`w-full px-3 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2
            ${error ? 'border-rose-300 focus:ring-rose-500' : 'border-gray-200 focus:ring-indigo-500'} ${className}`} />
        {error ? <p className="text-xs text-rose-600 mt-1">{error}</p>
               : hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
      </label>
    );
  }
);
