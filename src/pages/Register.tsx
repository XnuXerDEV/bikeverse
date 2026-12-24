import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import AuthShell from '../components/ui/AuthShell';
import Field from '../components/ui/Field';
import { useAuth } from '../features/auth/AuthProvider';
import { safePath, type FieldErrors } from '../features/auth/auth';
import { useTitle } from '../hooks/useTitle';

const initial = { name: '', email: '', password: '', confirm: '' };

export default function Register() {
  useTitle('Daftar — BIKEVERSE');
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const rawFrom = (location.state as { from?: string } | null)?.from;
  const from = safePath(rawFrom);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<FieldErrors>({});

  if (user) return <Navigate to={from} replace />;

  const set = (field: keyof typeof initial) => (value: string) => setValues({ ...values, [field]: value });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = register(values);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    navigate(from, { replace: true });
  };

  const fieldProps = (field: keyof typeof initial) => ({
    id: field,
    value: values[field],
    onChange: (e: ChangeEvent<HTMLInputElement>) => set(field)(e.target.value),
    'aria-invalid': !!errors[field],
    'aria-describedby': errors[field] ? `${field}-error` : field === 'password' ? 'password-hint' : undefined,
  });

  return (
    <AuthShell
      title="Daftar"
      subtitle="Buat akun simulasi untuk checkout. Akun hanya tersimpan di browser ini."
      footer={
        <>
          Sudah punya akun?{' '}
          <Link
            to="/login"
            state={rawFrom ? { from: rawFrom } : undefined}
            className="text-chalk underline hover:text-lime"
          >
            Masuk
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <Field id="name" label="Nama lengkap" error={errors.name}>
          <input {...fieldProps('name')} name="name" type="text" autoComplete="name" className="input" />
        </Field>
        <Field id="email" label="Email" error={errors.email}>
          <input {...fieldProps('email')} name="email" type="email" autoComplete="email" className="input" />
        </Field>
        <Field id="password" label="Kata sandi" error={errors.password} hint="Minimal 8 karakter.">
          <input
            {...fieldProps('password')}
            name="password"
            type="password"
            autoComplete="new-password"
            className="input"
          />
        </Field>
        <Field id="confirm" label="Ulangi kata sandi" error={errors.confirm}>
          <input
            {...fieldProps('confirm')}
            name="confirm"
            type="password"
            autoComplete="new-password"
            className="input"
          />
        </Field>
        <button type="submit" className="btn-primary mt-2 w-full">
          Daftar
        </button>
      </form>
    </AuthShell>
  );
}
