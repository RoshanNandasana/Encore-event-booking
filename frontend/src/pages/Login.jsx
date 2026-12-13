import { Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Modal from '../components/common/Modal.jsx';
import Spinner from '../components/common/Spinner.jsx';
import AuthField from '../components/layout/AuthField.jsx';
import AuthLayout from '../components/layout/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const { state } = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const bind = (key) => ({
    value: values[key],
    error: errors[key],
    onChange: (event) => setValues({ ...values, [key]: event.target.value })
  });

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
              onClick={() => setForgotOpen(true)}
              className="text-xs font-semibold text-[#ff5a63] transition hover:text-[#ff7880]"
            >
              Forgot password?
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

      <Modal open={forgotOpen} title="Reset password" onClose={() => setForgotOpen(false)}>
        <p className="text-sm leading-relaxed text-white/75">
          Self-service password resets are not enabled yet. Contact your Encore administrator or email{' '}
          <span className="font-semibold text-white">support@encore.events</span> to regain access, or create a new account.
        </p>
      </Modal>
    </AuthLayout>
  );
}
