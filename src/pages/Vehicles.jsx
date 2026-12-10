import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { managerApi } from '../api.js';
import Pager from '../components/Pager.jsx';
import { formatDate } from '../format.js';

export default function Vehicles() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let outdated = false;
    const timer = setTimeout(() => {
      managerApi
        .authRequest(`/vehicles?${new URLSearchParams({ q: search, page })}`)
        .then((result) => {
          if (outdated) return;
          setData(result);
          setPage(result.page);
          setError('');
        })
        .catch((err) => !outdated && setError(err.message));
    }, 250);
    return () => {
      outdated = true;
      clearTimeout(timer);
    };
  }, [search, page]);

  const vehicles = data?.vehicles;

  return (
    <>
      <header className="banner">
        <h1>Vehicles</h1>
        <p>Every vehicle your workshop has worked on, with its history.</p>
      </header>

      <input
        type="search"
        className="search"
        aria-label="Search vehicles"
        placeholder="Search by vehicle number, owner or mobile"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
      />

      {error && (
        <p className="error spaced" role="alert">
          {error}
        </p>
      )}
      {!data && !error && <p className="muted">Loading vehicles…</p>}
      {vehicles?.length === 0 && (
        <section className="card">
          {search ? 'No vehicle matches your search.' : 'No vehicles yet. They appear when you open a job card.'}
        </section>
      )}

      {vehicles?.length > 0 && (
        <section className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Owner</th>
                <th>Visits</th>
                <th>Last visit</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((v) => (
                <tr key={v.id}>
                  <td data-label="Vehicle">
                    <Link to={`/manager/vehicles/${v.id}`}>
                      <strong>{v.regNumber}</strong>
                    </Link>
                    <div className="muted small">
                      {v.make} {v.model}
                    </div>
                  </td>
                  <td data-label="Owner">
                    {v.ownerName}
                    <div className="muted small">{v.ownerMobile}</div>
                  </td>
                  <td data-label="Visits">{v.jobs}</td>
                  <td data-label="Last visit">{v.lastVisit ? formatDate(v.lastVisit) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pager data={data} noun="vehicle" onPage={setPage} />
        </section>
      )}
    </>
  );
}
