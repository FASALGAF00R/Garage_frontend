import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../api.js';

// Tick boxes for the services a workshop offers.
export default function CategoryPicker({ selected, onChange }) {
  const [categories, setCategories] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .authRequest('/categories')
      .then((data) => setCategories(data.categories))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!categories) return <p className="muted">Loading categories…</p>;

  // Inactive categories are listed only if this workshop already has them.
  const shown = categories.filter((c) => c.isActive || selected.includes(c.id));

  if (shown.length === 0) {
    return (
      <p className="muted">
        No service categories yet. <Link to="/admin/categories">Add categories</Link> first.
      </p>
    );
  }

  const toggle = (id, checked) =>
    onChange(checked ? [...selected, id] : selected.filter((other) => other !== id));

  return (
    <div className="picker">
      {shown.map((c) => (
        <label key={c.id} className="check">
          <input
            type="checkbox"
            checked={selected.includes(c.id)}
            onChange={(e) => toggle(c.id, e.target.checked)}
          />
          {c.name}
          {!c.isActive && <span className="muted small">(inactive)</span>}
        </label>
      ))}
    </div>
  );
}
