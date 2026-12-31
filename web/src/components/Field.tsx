import type { InputHTMLAttributes } from 'react';

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  name: string;
  label: string;
  error?: string;
};

// Phase 4's accessible field: the error is read out with the input
export function Field({ name, label, error, ...input }: FieldProps) {
  return (
    <div className="mb-3">
      <label htmlFor={name} className="block font-medium">{label}</label>
      <input id={name} name={name} {...input}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className="block w-full rounded border p-2
          aria-invalid:border-red-700" />
      {error && (
        <p id={`${name}-error`} className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
