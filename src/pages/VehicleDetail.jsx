import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { managerApi } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { FUEL_TYPES, JOB_STATUS, PAYMENT_STATUS, formatDate, formatMoney } from '../format.js';

// One vehicle: who owns it, and every visit.
export default function VehicleDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    managerApi
      .authRequest(`/vehicles/${id}`)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [id]);

  if (!data) {
    return (
      <>
        <header className="banner">
          <h1>Vehicle</h1>
        </header>
        {error ? (
          <>
            <p className="error" role="alert">
              {error}
            </p>
            <Link to="/manager/vehicles">Back to vehicles</Link>
          </>
        ) : (
          <p className="muted">Loading…</p>
        )}
      </>
    );
  }

  const { vehicle: v, jobs } = data;
  const fuel = FUEL_TYPES.find(([value]) => value === v.fuelType)?.[1];

  return (
    <>
      <header className="banner">
        <h1>{v.regNumber}</h1>
        <p>
          {v.make} {v.model}
          {v.year ? ` (${v.year})` : ''}
          {fuel ? ` · ${fuel}` : ''}
        </p>
      </header>

      <div className="small">
        <Link to="/manager/vehicles">← All vehicles</Link>
      </div>

      <section className="card details">
        <h2>Owner</h2>
        <dl>
          <div>
            <dt>Name</dt>
            <dd>{v.ownerName}</dd>
          </div>
          <div>
            <dt>Mobile</dt>
            <dd>{v.ownerMobile}</dd>
          </div>
          <div>
            <dt>Online account</dt>
            <dd>{v.hasAccount ? 'Linked' : 'Not linked'}</dd>
          </div>
        </dl>
        <Link to={`/manager/job-cards/new?${new URLSearchParams({ reg: v.regNumber })}`} className="small">
          Open a new job card for this vehicle
        </Link>
      </section>

      <section className="card">
        <h2>Service history</h2>
        {jobs.length === 0 ? (
          <p className="muted">No visits yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Job</th>
                <th>Work</th>
                <th>Status</th>
                <th>Bill</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td data-label="Job">
                    <Link to={`/manager/job-cards/${job.id}`}>
                      <strong>{job.label}</strong>
                    </Link>
                    <div className="muted small">{formatDate(job.createdAt)}</div>
                  </td>
                  <td data-label="Work">{job.complaint}</td>
                  <td data-label="Status">
                    <StatusBadge map={JOB_STATUS} value={job.status} />
                  </td>
                  <td data-label="Bill">
                    {formatMoney(job.total)}
                    <div>
                      <StatusBadge map={PAYMENT_STATUS} value={job.paymentStatus} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
