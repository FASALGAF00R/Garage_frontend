import { ArrowLeft, Check, MapPin, Phone, Printer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { cn } from '@/user/lib/utils';
import { customerApi } from '../../api.js';
import { formatDateTime, formatDay, formatMoney, methodName } from '../../format.js';
import { FormError } from '../components/AuthCard.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusPill from '../components/StatusPill.jsx';
import { Button } from '../components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card.jsx';

const STEPS = [
  ['received', 'Received'],
  ['in_progress', 'Work started'],
  ['ready', 'Ready for pickup'],
  ['delivered', 'Delivered'],
];

function Progress({ status }) {
  const current = STEPS.findIndex(([value]) => value === status);
  return (
    <ol className="grid gap-3 sm:grid-cols-4" aria-label="Progress">
      {STEPS.map(([value, label], index) => {
        const done = index < current || status === 'delivered';
        const now = index === current && status !== 'delivered';
        return (
          <li key={value} className="flex items-center gap-3 text-sm" aria-current={now ? 'step' : undefined}>
            <span
              className={cn(
                'relative flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-muted-foreground',
                done && 'border-primary bg-primary text-primary-foreground',
                now && 'border-primary font-semibold text-primary',
              )}
            >
              {now && <span aria-hidden="true" className="absolute -inset-0.5 animate-ping rounded-full border-2 border-primary motion-reduce:hidden" />}
              {done ? <Check className="size-4" aria-hidden="true" /> : index + 1}
            </span>
            <span className={cn(now && 'font-semibold', !done && !now && 'text-muted-foreground')}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default function JobDetailPage() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    customerApi
      .authRequest(`/jobs/${id}`)
      .then((data) => setJob(data.job))
      .catch((err) => setError(err.message));
  }, [id]);

  const back = (
    <Link to="/customer/jobs" className="inline-flex items-center gap-1.5 text-sm text-primary underline print:hidden">
      <ArrowLeft className="size-4" aria-hidden="true" />
      All jobs
    </Link>
  );

  if (!job) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-8 sm:px-6">
        {back}
        <FormError message={error} />
        {!error && <p className="text-muted-foreground">Loading…</p>}
      </div>
    );
  }

  const { vehicle, workshop } = job;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      {back}
      <PageHeader title={`${vehicle.regNumber} · ${job.label}`} description={`${vehicle.make} ${vehicle.model} at ${workshop.name}`}>
        <div className="flex flex-wrap gap-2">
          <StatusPill kind="job" value={job.status} />
          <StatusPill kind="payment" value={job.paymentStatus} />
        </div>
      </PageHeader>

      {/* Only on paper */}
      <div className="hidden print:block">
        <h1 className="text-xl font-bold">{workshop.name}</h1>
        <p className="text-sm">
          {workshop.address}, {workshop.city} {workshop.pincode} · {workshop.phone}
          {workshop.gstin && ` · GSTIN ${workshop.gstin}`}
        </p>
        <p className="mt-2 text-sm">
          Bill for {job.label} · {vehicle.regNumber} {vehicle.make} {vehicle.model} · {formatDay(job.createdAt.slice(0, 10))}
        </p>
      </div>

      {job.status !== 'cancelled' && (
        <Card className="print:hidden">
          <CardContent>
            <Progress status={job.status} />
            {job.estimatedReady && job.status !== 'delivered' && (
              <p className="mt-4 text-sm text-muted-foreground">Expected ready by {formatDay(job.estimatedReady)}</p>
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3 print:block">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>
                <h2>Bill</h2>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {job.items.length === 0 ? (
                <p className="text-sm text-muted-foreground">The workshop has not added the bill yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="py-2 pr-3 font-medium">Item</th>
                        <th className="px-3 py-2 text-right font-medium">Qty</th>
                        <th className="px-3 py-2 text-right font-medium">Price</th>
                        <th className="px-3 py-2 text-right font-medium">GST</th>
                        <th className="py-2 pl-3 text-right font-medium">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {job.items.map((item) => (
                        <tr key={item.id} className="border-b last:border-0">
                          <td className="py-2 pr-3 break-words">
                            {item.name}
                            <span className="ml-1.5 text-xs text-muted-foreground">{item.kind === 'part' ? 'part' : 'labour'}</span>
                          </td>
                          <td className="px-3 py-2 text-right">{item.quantity}</td>
                          <td className="px-3 py-2 text-right whitespace-nowrap">{formatMoney(item.unitPrice)}</td>
                          <td className="px-3 py-2 text-right">{item.gstPercent}%</td>
                          <td className="py-2 pl-3 text-right whitespace-nowrap">{formatMoney(item.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <dl className="mt-4 ml-auto max-w-xs space-y-1 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Parts and labour</dt>
                  <dd>{formatMoney(job.subtotal)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">GST</dt>
                  <dd>{formatMoney(job.tax)}</dd>
                </div>
                {job.discount > 0 && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Discount</dt>
                    <dd>− {formatMoney(job.discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-4 border-t-2 border-foreground pt-2 text-base font-bold">
                  <dt>Total</dt>
                  <dd>{formatMoney(job.total)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Paid</dt>
                  <dd>{formatMoney(job.paid)}</dd>
                </div>
                <div className="flex justify-between gap-4 font-semibold">
                  <dt>Balance due</dt>
                  <dd>{formatMoney(job.balance)}</dd>
                </div>
              </dl>
              <Button variant="outline" size="sm" className="mt-4 print:hidden" onClick={() => window.print()}>
                <Printer aria-hidden="true" />
                Print bill
              </Button>
            </CardContent>
          </Card>

          {job.payments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>
                  <h2>Payments</h2>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="divide-y text-sm">
                  {job.payments.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <span>
                        {methodName(p.method)}
                        {p.reference && <span className="text-muted-foreground"> · {p.reference}</span>}
                        <span className="block text-xs text-muted-foreground">{formatDateTime(p.at)}</span>
                      </span>
                      <strong>{formatMoney(p.amount)}</strong>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6 print:hidden">
          <Card>
            <CardHeader>
              <CardTitle>
                <h2>Updates</h2>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-4 border-l-2 pl-4">
                {[...job.history].reverse().map((h, index) => (
                  <li key={`${h.at}-${index}`} className="text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill kind="job" value={h.status} />
                      <span className="text-xs text-muted-foreground">{formatDateTime(h.at)}</span>
                    </div>
                    {h.note && <p className="mt-1 break-words whitespace-pre-line">{h.note}</p>}
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                <h2>The work</h2>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="break-words whitespace-pre-line">{job.complaint}</p>
              {job.services.length > 0 && <p className="text-muted-foreground">{job.services.join(', ')}</p>}
              {job.odometer != null && <p className="text-muted-foreground">Odometer: {job.odometer.toLocaleString('en-IN')} km</p>}
              {job.mechanic && <p className="text-muted-foreground">Mechanic: {job.mechanic}</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                <h2>{workshop.name}</h2>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                {workshop.address}, {workshop.city}
              </p>
              <a href={`tel:${workshop.phone}`} className="flex items-center gap-2 text-primary underline">
                <Phone className="size-4 shrink-0" aria-hidden="true" />
                {workshop.phone}
              </a>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
