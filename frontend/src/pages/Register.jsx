import { Check, Lock, Mail, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Spinner from '../components/common/Spinner.jsx';
import AuthField from '../components/layout/AuthField.jsx';
import AuthLayout from '../components/layout/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { passwordChecks, registrationErrors } from '../utils/authRules.js';

const STRENGTH_COLORS = ['bg-coral-500', 'bg-orange-500', 'bg-emerald-500'];

export default function Register() {
  const { register } = useAuth();
  const { state } = useLocation();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const checks = passwordChecks(values.password);
  const score = checks.filter((check) => check.passed).length;

  const bind = (key) => ({
    value: values[key],
    error: errors[key],
    onChange: (event) => setValues({ ...values, [key]: event.target.value })
  });

  const submit = async (event) => {
    event.preventDefault();
    const next = registrationErrors(values);
    setErrors(next);
    setMessage('');
    if (busy || Object.keys(next).length) return;

    setBusy(true);
    try {
      await register({ ...values, email: values.email.trim() });
    } catch (error) {
      setErrors(error.fields);
      setMessage(error.message);
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="It takes less than a minute.">
      <form onSubmit={submit} noValidate className="space-y-4">
        <AuthField
          label="Full name"
          icon={User}
          autoComplete="name"
          maxLength={60}
          placeholder="Your full name"
          {...bind('name')}
        />
        <AuthField
          label="Email address"
          icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          {...bind('email')}
        />
        <AuthField
          label="Password"
          icon={Lock}
          isPassword
          maxLength={72}
          autoComplete="new-password"
          placeholder="••••••••"
          {...bind('password')}
        />
        <div>
          <div className="flex gap-1.5">
            {[0, 1, 2].map((index) => (
              <span
                key={index}
                className={`h-1.5 flex-1 rounded-full transition-colors ${index < score ? STRENGTH_COLORS[score - 1] : 'bg-white/10'}`}
              />
            ))}
          </div>
          <ul className="mt-2 space-y-1 text-xs">
            {checks.map((check) => (
              <li key={check.label} className={`flex items-center gap-1.5 ${check.passed ? 'text-emerald-400' : 'text-white/45'}`}>
                <Check size={13} /> {check.label}
              </li>
            ))}
          </ul>
        </div>
        <AuthField
          label="Confirm password"
          icon={Lock}
          isPassword
          maxLength={72}
          autoComplete="new-password"
          placeholder="••••••••"
          {...bind('confirmPassword')}
        />
        {message && (
          <p role="alert" className="text-sm font-medium text-coral-400">
            {message}
          </p>
        )}
        <button type="submit" className="auth-submit mt-2" disabled={busy}>
          {busy ? <Spinner /> : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-center text-xs text-white/55 sm:text-sm">
        Already registered?{' '}
        <Link to="/login" state={state} className="font-semibold text-[#ff5a63] transition hover:text-[#ff7880]">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
