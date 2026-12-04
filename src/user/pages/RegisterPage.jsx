import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';
import AuthCard, { Field, FormError } from '../components/AuthCard.jsx';
import PasswordField from '../components/PasswordField.jsx';
import { Button } from '../components/ui/button.jsx';
import { Input } from '../components/ui/input.jsx';

const empty = { name: '', mobile: '', email: '', password: '', confirm: '' };

export default function RegisterPage() {
  const { user, loading, register } = useAuth();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) return <div className="loading">Loading…</div>;
  if (user) return <Navigate to="/customer" replace />;

  // Props that connect one input to its value in "form".
  const field = (key) => ({
    id: key,
    value: form[key],
    onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    const { confirm, ...details } = form;
    if (details.password !== confirm) return setError('The two passwords do not match');
    setBusy(true);
    try {
      await register(details);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Create your account" description="It takes about a minute">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field id="name" label="Full name">
          <Input {...field('name')} autoComplete="name" className="h-10" maxLength={100} required />
        </Field>
        <Field id="mobile" label="Mobile number">
          <Input
            {...field('mobile')}
            type="tel"
            autoComplete="tel"
            placeholder="10-digit number"
            className="h-10"
            maxLength={16}
            required
          />
        </Field>
        <Field id="email" label="Email (optional)">
          <Input {...field('email')} type="email" autoComplete="email" className="h-10" maxLength={200} />
        </Field>
        <Field id="password" label="Password (6 characters or more)">
          <PasswordField {...field('password')} autoComplete="new-password" minLength={6} maxLength={128} required />
        </Field>
        <Field id="confirm" label="Confirm password">
          <PasswordField {...field('confirm')} autoComplete="new-password" required />
        </Field>
        <FormError message={error} />
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          <UserPlus aria-hidden="true" />
          {busy ? 'Creating account…' : 'Create account'}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Already registered?{' '}
          <Link to="/customer/login" className="font-medium text-primary underline">
            Log in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
