import { useState } from 'react';
import { adminApi } from '../api.js';

// "category" is empty when adding, or the one being edited.
export default function CategoryForm({ category, onSaved, onCancel }) {
  const { id } = category;
  const [name, setName] = useState(category.name ?? '');
  const [description, setDescription] = useState(category.description ?? '');
  const [isActive, setIsActive] = useState(category.isActive ?? true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await adminApi.authRequest(id ? `/categories/${id}` : '/categories', {
        method: id ? 'PUT' : 'POST',
        body: { name, description, isActive },
      });
      onSaved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="fields">
        <label className="wide">
          Category name
          <input required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="wide">
          Description (optional)
          <textarea
            rows={3}
            maxLength={300}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
      </div>

      {id && (
        <label className="check">
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
          Active (can be offered by workshops)
        </label>
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="actions">
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Saving…' : id ? 'Save changes' : 'Add category'}
        </button>
        <button type="button" className="link-button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
