import { CalendarPlus, CheckCircle2, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { customerApi } from '../../api.js';
import { formatDate, formatDay, formatTime } from '../../format.js';
import { FormError } from '../components/AuthCard.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusPill from '../components/StatusPill.jsx';
import { Button } from '../components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card.jsx';

export default function BookingsPage() {
  const { state } = useLocation();
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState('');

  const load = () =>
    customerApi
      .authRequest('/bookings')
      .then((data) => setBookings(data.bookings))
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  const cancel = async (booking) => {
    if (!window.confirm('Cancel this booking?')) return;
    setError('');
    try {
      await customerApi.authRequest(`/bookings/${booking.id}/cancel`, { method: 'POST' });
    } catch (err) {
      setError(err.message);
    }
    load();
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <PageHeader title="Your bookings" description="Requests you sent to workshops.">
        <Button asChild variant="secondary">
          <Link to="/customer/book">
            <CalendarPlus aria-hidden="true" />
            Book a service
          </Link>
        </Button>
      </PageHeader>

      {state?.booked && (
        <p role="status" className="flex gap-3 rounded-lg bg-green-100 px-4 py-3 text-sm text-green-900">
          <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
          Your request was sent to {state.booked}. They will confirm it here. Bring your vehicle on the day you chose.
        </p>
      )}
      <FormError message={error} />
      {!bookings && !error && <p className="text-muted-foreground">Loading…</p>}
      {bookings?.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            You have no bookings yet.{' '}
            <Link to="/customer/book" className="font-medium text-primary underline">
              Book a service
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {bookings?.map((b) => (
          <Card key={b.id}>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <CardTitle>
                  <h2 className="break-words">{b.workshop?.name ?? 'Workshop'}</h2>
                </CardTitle>
                <StatusPill kind="booking" value={b.status} />
              </div>
              <p className="text-sm text-muted-foreground">
                {b.regNumber} · {b.make} {b.model}
              </p>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>
                <span className="text-muted-foreground">Visit: </span>
                <strong>
                  {formatDay(b.preferredDate)}
                  {b.preferredTime && `, ${formatTime(b.preferredTime)}`}
                </strong>
              </p>
              {b.services.length > 0 && (
                <p>
                  <span className="text-muted-foreground">Services: </span>
                  {b.services.join(', ')}
                </p>
              )}
              {b.description && <p className="break-words whitespace-pre-line text-muted-foreground">{b.description}</p>}
              {b.reply && (
                <p className="rounded-md bg-muted px-3 py-2 break-words">
                  <span className="font-medium">{b.workshop?.name ?? 'Workshop'}: </span>
                  {b.reply}
                </p>
              )}
              <p className="text-xs text-muted-foreground">Sent on {formatDate(b.createdAt)}</p>
              <div className="flex flex-wrap items-center gap-3">
                {['requested', 'confirmed'].includes(b.status) && (
                  <Button variant="outline" size="sm" onClick={() => cancel(b)}>
                    Cancel booking
                  </Button>
                )}
                {b.workshop?.phone && (
                  <a href={`tel:${b.workshop.phone}`} className="inline-flex items-center gap-1.5 text-primary underline">
                    <Phone className="size-4" aria-hidden="true" />
                    {b.workshop.phone}
                  </a>
                )}
                {b.status === 'checked_in' && (
                  <Link to="/customer/jobs" className="text-primary underline">
                    See the job
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
