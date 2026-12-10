import { CalendarPlus, Clock, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { cn } from '@/user/lib/utils';
import { customerApi } from '../../api.js';
import { daysFromToday, formatHours, todayInIndia } from '../../format.js';
import { FormError, Field } from '../components/AuthCard.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { Badge } from '../components/ui/badge.jsx';
import { Button } from '../components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card.jsx';
import { Input } from '../components/ui/input.jsx';
import { Select } from '../components/ui/select.jsx';
import { Textarea } from '../components/ui/textarea.jsx';

const EMPTY = { regNumber: '', make: '', model: '', description: '', preferredDate: '', preferredTime: '' };

export default function BookPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [workshops, setWorkshops] = useState(null);
  const [saved, setSaved] = useState([]); // vehicles from earlier jobs
  const [workshopId, setWorkshopId] = useState(params.get('workshop') ?? '');
  const [serviceIds, setServiceIds] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    customerApi
      .authRequest('/workshops')
      .then((data) => {
        setWorkshops(data.workshops);
        // With a single workshop there is nothing to choose.
        if (data.workshops.length === 1) setWorkshopId(data.workshops[0].id);
      })
      .catch((err) => setError(err.message));
    customerApi
      .authRequest('/vehicles')
      .then((data) => setSaved(data.vehicles))
      .catch(() => {});
  }, []);

  const workshop = workshops?.find((w) => w.id === workshopId);
  const set = (field) => (event) => setForm((f) => ({ ...f, [field]: event.target.value }));

  const chooseWorkshop = (id) => {
    setWorkshopId(id);
    setServiceIds([]);
  };

  const useSaved = (reg) => {
    const vehicle = saved.find((v) => v.regNumber === reg);
    if (vehicle) setForm((f) => ({ ...f, regNumber: vehicle.regNumber, make: vehicle.make, model: vehicle.model }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await customerApi.authRequest('/bookings', { method: 'POST', body: { ...form, workshopId, serviceIds } });
      navigate('/customer/bookings', { state: { booked: workshop.name } });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <PageHeader title="Book a service" description="Choose a workshop and tell them when you would like to come." />

      {!workshops && !error && <p className="text-muted-foreground">Loading workshops…</p>}
      {workshops?.length === 0 && <p className="text-muted-foreground">No workshop is taking bookings yet. Please check again later.</p>}

      {workshops?.length > 0 && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <section aria-labelledby="pick-workshop" className="space-y-3">
            <h2 id="pick-workshop" className="text-lg font-semibold">
              1. Choose a workshop
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {workshops.map((w) => (
                <label key={w.id} className="cursor-pointer">
                  <input
                    type="radio"
                    name="workshop"
                    className="peer sr-only"
                    required
                    checked={workshopId === w.id}
                    onChange={() => chooseWorkshop(w.id)}
                  />
                  <Card className="h-full transition peer-checked:border-primary peer-checked:ring-2 peer-checked:ring-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                    <CardHeader>
                      <CardTitle>{w.name}</CardTitle>
                      <CardDescription className="space-y-1">
                        <span className="flex items-start gap-2">
                          <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                          {w.address}, {w.city}
                        </span>
                        {formatHours(w.openingTime, w.closingTime) && (
                          <span className="flex items-center gap-2">
                            <Clock className="size-4 shrink-0" aria-hidden="true" />
                            {formatHours(w.openingTime, w.closingTime)}
                          </span>
                        )}
                      </CardDescription>
                    </CardHeader>
                    {w.services.length > 0 && (
                      <CardContent className="flex flex-wrap gap-1.5">
                        {w.services.map((s) => (
                          <Badge key={s.id} variant="secondary">
                            {s.name}
                          </Badge>
                        ))}
                      </CardContent>
                    )}
                  </Card>
                </label>
              ))}
            </div>
          </section>

          {workshop && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>
                    <h2>2. Your vehicle</h2>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {saved.length > 0 && (
                    <Field id="saved" label="Use a vehicle from your history">
                      <Select id="saved" value="" onChange={(e) => useSaved(e.target.value)}>
                        <option value="">Choose…</option>
                        {saved.map((v) => (
                          <option key={v.regNumber} value={v.regNumber}>
                            {v.regNumber} · {v.make} {v.model}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  )}
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field id="regNumber" label="Registration number">
                      <Input id="regNumber" required maxLength={16} placeholder="KL07AB1234" autoCapitalize="characters" value={form.regNumber} onChange={set('regNumber')} />
                    </Field>
                    <Field id="make" label="Make">
                      <Input id="make" required maxLength={60} placeholder="Maruti" value={form.make} onChange={set('make')} />
                    </Field>
                    <Field id="model" label="Model">
                      <Input id="model" required maxLength={60} placeholder="Swift" value={form.model} onChange={set('model')} />
                    </Field>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>
                    <h2>3. What does it need?</h2>
                  </CardTitle>
                  <CardDescription>Choose services, or describe the problem in your own words. You can do both.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {workshop.services.length > 0 && (
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Services">
                      {workshop.services.map((s) => {
                        const on = serviceIds.includes(s.id);
                        return (
                          <label key={s.id} className="cursor-pointer">
                            <input
                              type="checkbox"
                              className="peer sr-only"
                              checked={on}
                              onChange={(e) => setServiceIds((ids) => (e.target.checked ? [...ids, s.id] : ids.filter((id) => id !== s.id)))}
                            />
                            <span
                              className={cn(
                                'inline-block rounded-full border px-3 py-1.5 text-sm transition peer-focus-visible:ring-2 peer-focus-visible:ring-ring',
                                on ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-secondary',
                              )}
                            >
                              {s.name}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                  <Field id="description" label="Problem or work needed">
                    <Textarea id="description" maxLength={1000} rows={3} placeholder="For example: brakes make a noise when I stop" value={form.description} onChange={set('description')} />
                  </Field>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>
                    <h2>4. When would you like to come?</h2>
                  </CardTitle>
                  <CardDescription>The workshop will confirm or suggest another time.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <Field id="preferredDate" label="Date">
                    <Input id="preferredDate" type="date" required min={todayInIndia()} max={daysFromToday(60)} value={form.preferredDate} onChange={set('preferredDate')} />
                  </Field>
                  <Field id="preferredTime" label="Time (optional)">
                    <Input
                      id="preferredTime"
                      type="time"
                      min={workshop.openingTime || undefined}
                      max={workshop.closingTime || undefined}
                      value={form.preferredTime}
                      onChange={set('preferredTime')}
                    />
                  </Field>
                </CardContent>
              </Card>

              <FormError message={error} />
              <Button type="submit" size="lg" disabled={busy}>
                <CalendarPlus aria-hidden="true" />
                {busy ? 'Sending…' : 'Send booking request'}
              </Button>
            </>
          )}
          {!workshop && <FormError message={error} />}
        </form>
      )}
      {!workshops && <FormError message={error} />}
    </div>
  );
}
