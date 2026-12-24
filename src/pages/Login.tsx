import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import AuthShell from '../components/ui/AuthShell';
import Field from '../components/ui/Field';
import { useAuth } from '../features/auth/AuthProvider';
import { safePath, type FieldErrors } from '../features/auth/auth';
import { useTitle } from '../hooks/useTitle';

export default function Login() {
  useTitle('Masuk — BIKEVERSE');
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const rawFrom = (location.state as { from?: string } | null)?.from;
  const from = safePath(rawFrom);
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors>({});

  if (user) return <Navigate to={from} replace />;

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = login(values);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    navigate(from, { replace: true });
  };

  return (
    <AuthShell
      title="Masuk"
      subtitle="Masuk untuk melanjutkan checkout simulasi."
      footer={
        <>
          Belum punya akun?{' '}
          <Link
            to="/register"
            state={rawFrom ? { from: rawFrom } : undefined}
            className="text-chalk underline hover:text-lime"
          >
            Daftar
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {errors.form && (
          <p role="alert" className="border border-red-400/40 bg-red-400/10 px-3 py-2 text-sm text-red-300">
            {errors.form}
          </p>
        )}
        <Field id="email" label="Email" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            className="input"
            value={values.email}
            onChange={(e) => setValues({ ...values, email: e.target.value })}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
        </Field>
        <Field id="password" label="Kata sandi" error={errors.password}>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            className="input"
            value={values.password}
            onChange={(e) => setValues({ ...values, password: e.target.value })}
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? 'password-error' : undefined}
          />
        </Field>
        <button type="submit" className="btn-primary mt-2 w-full">
          Masuk
        </button>
      </form>
    </AuthShell>
  );
}
