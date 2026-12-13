import { Eye, EyeOff } from 'lucide-react';
import { useId, useState } from 'react';

export default function AuthField({
  label,
  icon: Icon,
  rightAction = null,
  error,
  isPassword = false,
  type = 'text',
  className = '',
  ...props
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const inputType = isPassword ? (visible ? 'text' : 'password') : type;

  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-xs font-semibold text-white/85">
          {label}
        </label>
        {rightAction}
      </div>
      <div className="relative">
        {Icon && (
          <Icon
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45"
          />
        )}
        <input
          id={id}
          type={inputType}
          className={`auth-input ${!Icon ? 'auth-input-plain' : ''} ${isPassword ? 'auth-input-password' : ''} ${error ? 'auth-input-error' : ''}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-white/55 transition hover:text-white"
            onClick={() => setVisible((current) => !current)}
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-coral-400">
          {error}
        </p>
      )}
    </div>
  );
}
