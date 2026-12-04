import { LogOut, Mail, Phone, ShieldAlert, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { customerApi } from '../../api.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { FormError } from '../components/AuthCard.jsx';
import { Badge } from '../components/ui/badge.jsx';
import { Button } from '../components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card.jsx';
import { features } from '../content.js';

export default function AccountPage() {
  const { logout } = useAuth();
  const [customer, setCustomer] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    customerApi
      .authRequest('/profile')
      .then((data) => setCustomer(data.customer))
      .catch((err) => setError(err.message));
  }, []);

  const handleLogout = async () => {
    setError('');
    try {
      await logout();
    } catch (err) {
      setError(`Logout failed. ${err.message}`);
    }
  };

  const details = customer && [
    [UserRound, 'Name', customer.name],
    [Phone, 'Mobile number', customer.mobile],
    [Mail, 'Email', customer.email || '—'],
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="bg-brand flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6 text-white">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold break-words">{customer ? `Hello, ${customer.name}` : 'My account'}</h1>
          <p className="text-white/85">Your customer account.</p>
        </div>
        <Button variant="secondary" onClick={handleLogout}>
          <LogOut aria-hidden="true" />
          Log out
        </Button>
      </div>

      <FormError message={error} />
      {!customer && !error && <p className="text-muted-foreground">Loading…</p>}

      {customer && (
        <>
          {!customer.isMobileVerified && (
            <p className="flex gap-3 rounded-lg bg-amber-100 px-4 py-3 text-sm text-amber-900">
              <ShieldAlert className="size-5 shrink-0" aria-hidden="true" />
              Your mobile number is not verified yet. Your vehicle records will appear once verification is
              available.
            </p>
          )}

          <div className="grid gap-5 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>
                  <h2>Your details</h2>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="space-y-4">
                  {details.map(([Icon, label, value]) => (
                    <div key={label} className="flex gap-3">
                      <Icon className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                      <div className="min-w-0">
                        <dt className="text-xs text-muted-foreground">{label}</dt>
                        <dd className="font-semibold break-words">{value}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-2">
              {features.map(({ icon: Icon, title, text }) => (
                <Card key={title}>
                  <CardHeader>
                    <Icon className="mb-1 size-6 text-primary" aria-hidden="true" />
                    <CardTitle>
                      <h2>{title}</h2>
                    </CardTitle>
                    <CardDescription>{text}</CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto">
                    <Badge variant="secondary">Coming soon</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
