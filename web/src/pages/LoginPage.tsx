import type { SubmitEvent } from 'react';
import { Navigate, useLocation } from 'react-router';
import type { Messages } from '../api/formErrors';
import { useAuth } from '../auth/authContext';
import { Field } from '../components/Field';
import { WakeNotice } from '../components/WakeNotice';
import { useForm } from '../hooks/useForm';

export function LoginPage() {
  const { auth, logIn } = useAuth();
  const location = useLocation();
  const { values, field, failure, sending, submit } =
    useForm({ email: '', password: '' });

  // logged in: back where RequireAuth found us, or the list
  const state = location.state as { from?: string } | null;
  if (auth.status === 'signedIn') {
    return <Navigate to={state?.from ?? '/'} replace />;
  }

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const errors: Messages = {};
    if (!values.email.includes('@')) errors.email = 'Enter your email.';
    if (values.password === '') errors.password = 'Enter your password.';
    submit(e.currentTarget, errors,
      () => logIn(values.email, values.password));
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 max-w-sm">
      <h2 className="text-xl font-bold">Log in</h2>
      <Field label="Email" type="email" autoComplete="username"
        {...field('email')} />
      <Field label="Password" type="password"
        autoComplete="current-password" {...field('password')} />
      {failure.form && (
        <p role="alert" className="mb-2 text-red-700">{failure.form}</p>
      )}
      <button type="submit" disabled={sending}
        className="rounded bg-brand-700 px-4 py-2 text-white
          hover:bg-brand-800 disabled:bg-brand-800">
        {sending ? 'Logging in...' : 'Log in'}
      </button>
      <WakeNotice busy={sending} />
    </form>
  );
}
