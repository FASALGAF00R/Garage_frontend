import { useState } from 'react';
import { adminApi } from '../api.js';
import CategoryPicker from './CategoryPicker.jsx';

// Chooses which services one workshop offers, without opening the whole edit form.
export default function AssignServices({ workshop, onSaved, onCancel }) {
  const [selected, setSelected] = useState(workshop.serviceCategories.map((c) => c.id));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await adminApi.authRequest(`/workshops/${workshop.id}`, {
        method: 'PUT',
        body: { serviceCategoryIds: selected },
      });
      onSaved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <p className="muted">Tick the services this workshop offers.</p>
      <CategoryPicker selected={selected} onChange={setSelected} />

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="actions">
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save services'}
        </button>
        <button type="button" className="link-button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
