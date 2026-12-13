import { KeyRound, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Modal from '../components/common/Modal.jsx';
import Spinner from '../components/common/Spinner.jsx';
import AuthField from '../components/layout/AuthField.jsx';
import AuthLayout from '../components/layout/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const DEMO_ACCOUNTS = [
  {
    role: 'User',
    name: 'Asha Patel',
    email: 'user@example.com',
    password: 'UserPass123',
    icon: User,
    badgeClass: 'bg-white/10 text-white/85'
  },
  {
    role: 'Admin',
    name: 'Admin',
    email: 'admin@example.com',
    password: 'ChangeMe123',
    icon: ShieldCheck,
    badgeClass: 'bg-[#ff525b]/20 text-[#ff5a63]'
  }
];

export default function Login() {
  const { login } = useAuth();
  const { state } = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);

  const bind = (key) => ({
    value: values[key],
    error: errors[key],
    onChange: (event) => setValues({ ...values, [key]: event.target.value })
  });

  const fillDemo = (account) => {
    setValues({ email: account.email, password: account.password });
    setErrors({});
    setMessage('');
    setDemoOpen(false);
  };

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!values.email.trim()) next.email = 'Email is required';
    if (!values.password) next.password = 'Password is required';
    setErrors(next);
    setMessage('');
    if (busy || Object.keys(next).length) return;

    setBusy(true);
    try {
      await login({ email: values.email.trim(), password: values.password });
    } catch (error) {
      setErrors(error.fields);
      setMessage(error.message);
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to discover and book events.">
      {state?.expired && (
        <p className="mb-4 rounded-xl border border-orange-500/30 bg-orange-500/15 p-3 text-sm text-orange-200">
          Your session expired. Please sign in again.
        </p>
      )}
      <form onSubmit={submit} noValidate className="space-y-4">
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
          autoComplete="current-password"
          placeholder="••••••••"
          rightAction={
            <button
              type="button"
              onClick={() => setDemoOpen(true)}
              className="text-xs font-semibold text-[#ff5a63] transition hover:text-[#ff7880]"
            >
              Demo accounts
            </button>
          }
          {...bind('password')}
        />
        {message && (
          <p role="alert" className="text-sm font-medium text-coral-400">
            {message}
          </p>
        )}
        <button type="submit" className="auth-submit mt-2" disabled={busy}>
          {busy ? <Spinner /> : 'Sign in'}
        </button>
      </form>
      <p className="mt-6 text-center text-xs text-white/55 sm:text-sm">
        New to Encore?{' '}
        <Link to="/register" state={state} className="font-semibold text-[#ff5a63] transition hover:text-[#ff7880]">
          Create an account
        </Link>
      </p>

      <Modal open={demoOpen} title="Demo accounts" titleIcon={KeyRound} onClose={() => setDemoOpen(false)}>
        <p className="mb-4 text-sm text-white/60">Click an account to autofill the sign-in form.</p>
        <div className="space-y-3">
          {DEMO_ACCOUNTS.map((account) => {
            const Icon = account.icon;
            return (
              <button
                key={account.email}
                type="button"
                onClick={() => fillDemo(account)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/[0.12] bg-white/[0.04] p-4 text-left transition hover:border-[#ff525b]/70 hover:bg-[#ff525b]/[0.08]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-white/80">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{account.name}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${account.badgeClass}`}>
                        {account.role}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-white/60">{account.email}</p>
                    <p className="text-[11px] text-white/40">Password: {account.password}</p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-semibold text-[#ff5a63]">Autofill</span>
              </button>
            );
          })}
        </div>
      </Modal>
    </AuthLayout>
  );
}
