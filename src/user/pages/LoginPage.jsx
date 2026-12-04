import { LogIn } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';
import AuthCard, { Field, FormError } from '../components/AuthCard.jsx';
import PasswordField from '../components/PasswordField.jsx';
import { Button } from '../components/ui/button.jsx';
import { Input } from '../components/ui/input.jsx';

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) return <div className="loading">Loading…</div>;
  if (user) return <Navigate to="/customer" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login({ mobile, password });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Welcome back" description="Log in to your customer account">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field id="identifier" label="Mobile number">
          <Input
            id="identifier"
            type="tel"
            autoComplete="username"
            className="h-10"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            required
          />
        </Field>
        <Field id="password" label="Password">
          <PasswordField
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Field>
        <FormError message={error} />
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          <LogIn aria-hidden="true" />
          {busy ? 'Logging in…' : 'Log in'}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          New here?{' '}
          <Link to="/customer/register" className="font-medium text-primary underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
