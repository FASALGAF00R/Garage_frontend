import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { managerApi } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { JOB_STATUS, formatDate, formatDay, formatMoney } from '../format.js';

function Stat({ to, label, value, hint }) {
  return (
    <Link to={to} className="card stat">
      <span className="muted small">{label}</span>
      <strong>{value}</strong>
      {hint && <span className="muted small">{hint}</span>}
    </Link>
  );
}

// The manager's start page: what needs attention today.
export default function Overview() {
  const [summary, setSummary] = useState(null);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([managerApi.authRequest('/summary'), managerApi.authRequest('/job-cards?status=open')])
      .then(([s, jobs]) => {
        setSummary(s);
        setOpen(jobs);
      })
      .catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <header className="banner banner-row">
        <div>
          <h1>Overview</h1>
          <p>What needs attention in your workshop.</p>
        </div>
        <Link to="/manager/job-cards/new" className="banner-button">
          + New job card
        </Link>
      </header>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!summary && !error && <p className="muted">Loading…</p>}

      {summary && (
        <div className="cards-grid stats">
          <Stat to="/manager/bookings" label="Booking requests" value={summary.bookings.requested} hint="waiting for your answer" />
          <Stat to="/manager/bookings" label="Coming today" value={summary.bookings.today} hint="confirmed bookings" />
          <Stat to="/manager/job-cards?status=received" label="Received" value={summary.jobs.received} hint="not started" />
          <Stat to="/manager/job-cards?status=in_progress" label="In progress" value={summary.jobs.inProgress} />
          <Stat to="/manager/job-cards?status=ready" label="Ready for pickup" value={summary.jobs.ready} />
          <Stat
            to="/manager/job-cards?dues=yes"
            label="Dues to collect"
            value={formatMoney(summary.dues.amount)}
            hint={`${summary.dues.jobs} ${summary.dues.jobs === 1 ? 'job' : 'jobs'}`}
          />
          <Stat to="/manager/job-cards" label="Collected today" value={formatMoney(summary.collectedToday)} />
        </div>
      )}

      {open && (
        <section className="card">
          <h2>Jobs in the workshop</h2>
          {open.jobs.length === 0 ? (
            <p className="muted">No open jobs. New vehicles you check in will appear here.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Vehicle</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th>Expected</th>
                </tr>
              </thead>
              <tbody>
                {open.jobs.map((job) => (
                  <tr key={job.id}>
                    <td data-label="Job">
                      <Link to={`/manager/job-cards/${job.id}`}>
                        <strong>{job.label}</strong>
                      </Link>
                      <div className="muted small">{formatDate(job.createdAt)}</div>
                    </td>
                    <td data-label="Vehicle">
                      {job.vehicle.regNumber}
                      <div className="muted small">
                        {job.vehicle.make} {job.vehicle.model}
                      </div>
                    </td>
                    <td data-label="Customer">{job.customerName}</td>
                    <td data-label="Status">
                      <StatusBadge map={JOB_STATUS} value={job.status} />
                    </td>
                    <td data-label="Expected">{formatDay(job.estimatedReady) || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {open.total > open.jobs.length && (
            <p className="small">
              <Link to="/manager/job-cards?status=open">See all {open.total} open jobs</Link>
            </p>
          )}
        </section>
      )}
    </>
  );
}
