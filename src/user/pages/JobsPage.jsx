import { ChevronRight, KeyRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { customerApi } from '../../api.js';
import { formatDate, formatMoney } from '../../format.js';
import { Field, FormError } from '../components/AuthCard.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusPill from '../components/StatusPill.jsx';
import { Button } from '../components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card.jsx';
import { Input } from '../components/ui/input.jsx';

// The workshop gives the owner a code when the vehicle is taken in. Typing it here links the job.
function ClaimCard({ onClaimed }) {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { jobId } = await customerApi.authRequest('/jobs/claim', { method: 'POST', body: { code } });
      onClaimed();
      navigate(`/customer/jobs/${jobId}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="size-5 text-primary" aria-hidden="true" />
          <h2>Add a job with your workshop code</h2>
        </CardTitle>
        <CardDescription>
          Left your vehicle without booking online? The workshop gives you an 8-letter code. Type it here to follow the job.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
          <div className="min-w-48 flex-1">
            <Field id="code" label="Code">
              <Input
                id="code"
                required
                maxLength={12}
                autoComplete="off"
                autoCapitalize="characters"
                placeholder="ABCD-EFGH"
                className="h-10 font-mono tracking-widest uppercase"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </Field>
          </div>
          <Button type="submit" size="lg" disabled={busy}>
            {busy ? 'Checking…' : 'Add job'}
          </Button>
        </form>
        <div className="mt-3">
          <FormError message={error} />
        </div>
      </CardContent>
    </Card>
  );
}

export default function JobsPage() {
  const [jobs, setJobs] = useState(null);
  const [error, setError] = useState('');

  const load = () =>
    customerApi
      .authRequest('/jobs')
      .then((data) => setJobs(data.jobs))
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <PageHeader title="My jobs" description="Work done on your vehicles, with bills and payments." />

      <ClaimCard onClaimed={load} />

      <FormError message={error} />
      {!jobs && !error && <p className="text-muted-foreground">Loading…</p>}
      {jobs?.length === 0 && (
        <p className="text-center text-muted-foreground">
          No jobs yet. Jobs from your bookings appear here once you bring the vehicle in.
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {jobs?.map((job) => (
          <Link key={job.id} to={`/customer/jobs/${job.id}`} className="group block">
            <Card className="h-full transition group-hover:shadow-md">
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <CardTitle>
                    <h2>
                      {job.vehicle.regNumber}{' '}
                      <span className="font-normal text-muted-foreground">
                        {job.vehicle.make} {job.vehicle.model}
                      </span>
                    </h2>
                  </CardTitle>
                  <StatusPill kind="job" value={job.status} />
                </div>
                <CardDescription>
                  {job.label} · {job.workshop.name} · {formatDate(job.createdAt)}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate text-muted-foreground">{job.complaint}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-2">
                    <strong>{formatMoney(job.total)}</strong>
                    <StatusPill kind="payment" value={job.paymentStatus} />
                    {job.balance > 0 && <span className="text-muted-foreground">{formatMoney(job.balance)} due</span>}
                  </p>
                </div>
                <ChevronRight className="size-5 shrink-0 text-muted-foreground transition group-hover:translate-x-1" aria-hidden="true" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
