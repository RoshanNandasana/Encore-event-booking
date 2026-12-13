import { useId } from 'react';

export default function Field({ label, error, hint, as: Control = 'input', className = '', children, ...props }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-white/60">{label}</label>
      <Control
        id={id}
        className={`input ${Control === 'textarea' ? 'py-3' : ''} ${error ? '!border-coral-500' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      >
        {children}
      </Control>
      {hint && !error && <p className="mt-1.5 text-xs text-white/40">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-coral-400">{error}</p>}
    </div>
  );
}
