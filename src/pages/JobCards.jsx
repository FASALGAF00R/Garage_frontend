import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { managerApi } from '../api.js';
import Pager from '../components/Pager.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { JOB_STATUS, PAYMENT_STATUS, formatDate, formatMoney } from '../format.js';

const FILTERS = [
  ['open', 'Open jobs'],
  ['received', 'Received'],
  ['in_progress', 'In progress'],
  ['ready', 'Ready for pickup'],
  ['dues', 'Dues to collect'],
  ['delivered', 'Delivered'],
  ['cancelled', 'Cancelled'],
  ['all', 'All jobs'],
];

export default function JobCards() {
  // The filter lives in the address, so links from the overview page can open it.
  const [params, setParams] = useSearchParams();
  const filter = params.get('dues') ? 'dues' : (params.get('status') ?? 'open');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let outdated = false;
    const query = new URLSearchParams({ q: search, page });
    if (filter === 'dues') query.set('dues', 'yes');
    else if (filter !== 'all') query.set('status', filter);
    const timer = setTimeout(() => {
      managerApi
        .authRequest(`/job-cards?${query}`)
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
  }, [filter, search, page]);

  const changeFilter = (value) => {
    setParams(value === 'open' ? {} : value === 'dues' ? { dues: 'yes' } : { status: value });
    setPage(1);
  };

  const jobs = data?.jobs;

  return (
    <>
      <header className="banner banner-row">
        <div>
          <h1>Job cards</h1>
          <p>Every vehicle that has come in for work.</p>
        </div>
        <Link to="/manager/job-cards/new" className="banner-button">
          + New job card
        </Link>
      </header>

      <div className="toolbar">
        <input
          type="search"
          className="search"
          aria-label="Search job cards"
          placeholder="Search by job no., vehicle number, name or mobile"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select aria-label="Show" className="filter" value={filter} onChange={(e) => changeFilter(e.target.value)}>
          {FILTERS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="error spaced" role="alert">
          {error}
        </p>
      )}
      {!data && !error && <p className="muted">Loading job cards…</p>}
      {jobs?.length === 0 && (
        <section className="card">{search ? 'No job card matches your search.' : 'No job cards here.'}</section>
      )}

      {jobs?.length > 0 && (
        <section className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Job</th>
                <th>Vehicle</th>
                <th>Customer</th>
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
                  <td data-label="Vehicle">
                    {job.vehicle.regNumber}
                    <div className="muted small">
                      {job.vehicle.make} {job.vehicle.model}
                    </div>
                  </td>
                  <td data-label="Customer">
                    {job.customerName}
                    <div className="muted small">{job.customerMobile}</div>
                  </td>
                  <td data-label="Status">
                    <StatusBadge map={JOB_STATUS} value={job.status} />
                  </td>
                  <td data-label="Bill">
                    {formatMoney(job.total)}
                    <div>
                      <StatusBadge map={PAYMENT_STATUS} value={job.paymentStatus} />
                    </div>
                    {job.balance > 0 && <div className="muted small">{formatMoney(job.balance)} due</div>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pager data={data} noun="job" onPage={setPage} />
        </section>
      )}
    </>
  );
}
