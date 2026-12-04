import { useEffect, useState } from 'react';
import { managerApi } from '../api.js';

// All active categories, with the ones this workshop offers listed first.
export default function ManagerServices() {
  const [categories, setCategories] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    managerApi
      .authRequest('/categories')
      .then((data) => setCategories(data.categories))
      .catch((err) => setError(err.message));
  }, []);

  const offered = categories?.filter((c) => c.offered).length ?? 0;

  return (
    <>
      <header className="banner">
        <h1>Service Categories</h1>
        <p>
          {categories
            ? `Your workshop offers ${offered} of ${categories.length}.`
            : 'Services available to workshops.'}
        </p>
      </header>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!categories && !error && <p className="muted">Loading categories…</p>}
      {categories?.length === 0 && <section className="card">No service categories yet.</section>}
      {categories?.length > 0 && offered === 0 && (
        <p className="warning">
          No services are selected for your workshop yet. Ask the admin to add them.
        </p>
      )}

      <div className="cards-grid">
        {categories?.map((c) => (
          <section className="card" key={c.id}>
            <h2>{c.name}</h2>
            <p className="muted">{c.description}</p>
            <span className={c.offered ? 'tag offered' : 'tag'}>
              {c.offered ? '✓ Offered by you' : 'Not offered'}
            </span>
          </section>
        ))}
      </div>
    </>
  );
}
