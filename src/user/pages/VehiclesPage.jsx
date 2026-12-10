import { CarFront } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { customerApi } from '../../api.js';
import { FUEL_TYPES, formatDate, formatMoney } from '../../format.js';
import { FormError } from '../components/AuthCard.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusPill from '../components/StatusPill.jsx';
import { Badge } from '../components/ui/badge.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card.jsx';

// Each vehicle with every visit, and the parts that were changed.
export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    customerApi
      .authRequest('/vehicles')
      .then((data) => setVehicles(data.vehicles))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <PageHeader title="Your vehicles" description="Everything done to each vehicle, and the parts that were changed." />

      <FormError message={error} />
      {!vehicles && !error && <p className="text-muted-foreground">Loading…</p>}
      {vehicles?.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No vehicles yet. They appear here once a job is linked to your account.{' '}
            <Link to="/customer/jobs" className="font-medium text-primary underline">
              Add a job
            </Link>
          </CardContent>
        </Card>
      )}

      {vehicles?.map((v) => {
        const fuel = FUEL_TYPES.find(([value]) => value === v.fuelType)?.[1];
        return (
          <Card key={v.regNumber}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CarFront className="size-5 text-primary" aria-hidden="true" />
                <h2>{v.regNumber}</h2>
              </CardTitle>
              <CardDescription>
                {v.make} {v.model}
                {v.year ? ` (${v.year})` : ''}
                {fuel ? ` · ${fuel}` : ''} · {v.jobs.length} {v.jobs.length === 1 ? 'visit' : 'visits'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="space-y-5 border-l-2 pl-4">
                {v.jobs.map((job) => (
                  <li key={job.id} className="text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={`/customer/jobs/${job.id}`} className="font-semibold text-primary underline">
                        {formatDate(job.date)}
                      </Link>
                      <StatusPill kind="job" value={job.status} />
                      <span className="text-muted-foreground">
                        {job.workshop}
                        {job.odometer != null && ` · ${job.odometer.toLocaleString('en-IN')} km`}
                      </span>
                    </div>
                    <p className="mt-1 break-words text-muted-foreground">{job.services.length ? job.services.join(', ') : job.complaint}</p>
                    {job.parts.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {job.parts.map((part, index) => (
                          <Badge key={`${part.name}-${index}`} variant="secondary">
                            {part.name}
                            {part.quantity !== 1 && ` × ${part.quantity}`} · {formatMoney(part.unitPrice)}
                          </Badge>
                        ))}
                      </div>
                    )}
                    <p className="mt-1 text-muted-foreground">
                      Bill {formatMoney(job.total)}
                      {job.balance > 0 && <span> · {formatMoney(job.balance)} due</span>}
                    </p>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
