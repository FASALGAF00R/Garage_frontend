import {
  Bell,
  CalendarPlus,
  CarFront,
  ClipboardList,
  LogOut,
  Mail,
  Phone,
  ShieldAlert,
  UserRound,
  Wrench,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { customerApi } from '../../api.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { formatDay, formatMoney } from '../../format.js';
import { FormError } from '../components/AuthCard.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusPill from '../components/StatusPill.jsx';
import { Badge } from '../components/ui/badge.jsx';
import { Button } from '../components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card.jsx';

const ACTIVE = ['received', 'in_progress', 'ready'];

export default function AccountPage() {
  const { logout } = useAuth();
  const [customer, setCustomer] = useState(null);
  const [jobs, setJobs] = useState(null);
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    customerApi
      .authRequest('/profile')
      .then((data) => setCustomer(data.customer))
      .catch((err) => setError(err.message));
    // The summaries are a bonus: if they fail, the rest of the page still works.
    customerApi.authRequest('/jobs').then((d) => setJobs(d.jobs)).catch(() => setJobs([]));
    customerApi.authRequest('/bookings').then((d) => setBookings(d.bookings)).catch(() => setBookings([]));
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

  const active = jobs?.filter((j) => ACTIVE.includes(j.status)) ?? [];
  const dues = jobs?.filter((j) => j.status !== 'cancelled' && j.balance > 0) ?? [];
  const dueTotal = dues.reduce((sum, j) => sum + Math.round(j.balance * 100), 0) / 100;
  const upcoming = bookings?.filter((b) => ['requested', 'confirmed'].includes(b.status)) ?? [];

  const shortcuts = [
    [CalendarPlus, 'Book a service', 'Pick a workshop and a day.', '/customer/book'],
    [ClipboardList, 'Bookings', bookings ? `${upcoming.length} open` : 'Your requests.', '/customer/bookings'],
    [Wrench, 'My jobs', jobs ? `${active.length} in the workshop` : 'Bills and progress.', '/customer/jobs'],
    [CarFront, 'Vehicles', 'History and parts changed.', '/customer/vehicles'],
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <PageHeader title={customer ? `Hello, ${customer.name}` : 'My account'} description="Your customer account.">
        <Button variant="secondary" onClick={handleLogout}>
          <LogOut aria-hidden="true" />
          Log out
        </Button>
      </PageHeader>

      <FormError message={error} />
      {!customer && !error && <p className="text-muted-foreground">Loading…</p>}

      {customer && (
        <>
          {!customer.isMobileVerified && (
            <p className="flex gap-3 rounded-lg bg-amber-100 px-4 py-3 text-sm text-amber-900">
              <ShieldAlert className="size-5 shrink-0" aria-hidden="true" />
              Your mobile number is not verified yet. So your records are not matched by number: a job joins your account
              when you book online, or when you type the code the workshop gives you.
            </p>
          )}

          {dues.length > 0 && (
            <p className="rounded-lg border border-primary px-4 py-3 text-sm">
              You have <strong>{formatMoney(dueTotal)}</strong> to pay on {dues.length} {dues.length === 1 ? 'job' : 'jobs'}.{' '}
              <Link to="/customer/jobs" className="font-medium text-primary underline">
                See jobs
              </Link>
            </p>
          )}

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {shortcuts.map(([Icon, title, text, to]) => (
              <Link key={to} to={to} className="group block">
                <Card className="h-full transition group-hover:shadow-md motion-safe:group-hover:-translate-y-1">
                  <CardHeader>
                    <Icon className="mb-1 size-6 text-primary" aria-hidden="true" />
                    <CardTitle>
                      <h2>{title}</h2>
                    </CardTitle>
                    <CardDescription>{text}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>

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

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>
                  <h2>In the workshop now</h2>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!jobs && <p className="text-sm text-muted-foreground">Loading…</p>}
                {jobs && active.length === 0 && (
                  <p className="text-sm text-muted-foreground">Nothing right now. Your vehicles in a workshop will show here.</p>
                )}
                <ul className="divide-y">
                  {active.map((job) => (
                    <li key={job.id}>
                      <Link to={`/customer/jobs/${job.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 hover:text-primary">
                        <span className="min-w-0">
                          <strong>{job.vehicle.regNumber}</strong>{' '}
                          <span className="text-muted-foreground">
                            {job.vehicle.make} {job.vehicle.model} · {job.workshop.name}
                          </span>
                          {job.estimatedReady && (
                            <span className="block text-xs text-muted-foreground">Expected ready by {formatDay(job.estimatedReady)}</span>
                          )}
                        </span>
                        <StatusPill kind="job" value={job.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
                {upcoming.length > 0 && (
                  <p className="mt-3 text-sm text-muted-foreground">
                    You also have {upcoming.length} open {upcoming.length === 1 ? 'booking' : 'bookings'}.{' '}
                    <Link to="/customer/bookings" className="text-primary underline">
                      See bookings
                    </Link>
                  </p>
                )}
                <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                  <Bell className="size-4" aria-hidden="true" />
                  Notifications by message are still being built.
                  <Badge variant="secondary">Coming soon</Badge>
                </p>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
