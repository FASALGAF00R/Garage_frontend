import { useEffect, useState } from 'react';
import { managerApi } from '../api.js';
import WorkshopLogo from '../components/WorkshopLogo.jsx';
import { formatHours } from '../format.js';

const Details = ({ title, rows }) => (
  <section className="card details">
    <h2>{title}</h2>
    <dl>
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value || '—'}</dd>
        </div>
      ))}
    </dl>
  </section>
);

export default function MyWorkshop() {
  const [manager, setManager] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    managerApi
      .authRequest('/profile')
      .then((data) => setManager(data.manager))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <header className="banner">
        <h1>My Workshop</h1>
        <p>{manager ? `Welcome, ${manager.name}.` : 'Your workshop details.'}</p>
      </header>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!manager && !error && <p className="muted">Loading…</p>}

      {manager && (
        <section className="card about">
          <WorkshopLogo url={manager.workshop.logoUrl} name={manager.workshop.name} />
          <div>
            <h2>{manager.workshop.name}</h2>
            <p className="muted">{manager.workshop.description || 'No description yet.'}</p>
          </div>
        </section>
      )}

      {manager && (
        <section className="card services">
          <h2>Services offered</h2>
          {manager.workshop.serviceCategories.length ? (
            <ul>
              {manager.workshop.serviceCategories.map((c) => (
                <li key={c.id} className="tag">
                  {c.name}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No services listed yet.</p>
          )}
        </section>
      )}

      {manager && (
        <div className="cards-grid">
          <Details
            title="Workshop"
            rows={[
              [
                'Opening hours',
                formatHours(manager.workshop.openingTime, manager.workshop.closingTime),
              ],
              ['Phone', manager.workshop.phone],
              ['Address', manager.workshop.address],
              ['City', manager.workshop.city],
              ['State', manager.workshop.state],
              ['PIN code', manager.workshop.pincode],
              ['GSTIN', manager.workshop.gstin],
            ]}
          />
          <Details
            title="Your account"
            rows={[
              ['Name', manager.name],
              ['Login email', manager.email],
              ['Role', 'Workshop manager'],
            ]}
          />
        </div>
      )}
    </>
  );
}
