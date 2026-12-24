import type { ReactNode } from 'react';

type Props = { id: string; label: string; error?: string; hint?: string; children: ReactNode };

/** Label + kontrol form + pesan bantuan/kesalahan yang terhubung lewat aria-describedby. */
export default function Field({ id, label, error, hint, children }: Props) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-mute">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-mute">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
