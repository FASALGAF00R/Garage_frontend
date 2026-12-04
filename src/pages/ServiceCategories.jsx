import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../api.js';
import CategoryForm from '../components/CategoryForm.jsx';
import Modal from '../components/Modal.jsx';

export default function ServiceCategories() {
  const [categories, setCategories] = useState(null);
  // null = popup closed, {} = adding, a category = editing it
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadCategories = useCallback(() => {
    adminApi
      .authRequest('/categories')
      .then((data) => setCategories(data.categories))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(loadCategories, [loadCategories]);

  const open = (category) => {
    setMessage('');
    setError('');
    setEditing(category);
  };

  const handleSaved = () => {
    setMessage(editing.id ? 'Category updated.' : 'Category added.');
    setEditing(null);
    loadCategories();
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`Delete the category "${category.name}"?`)) return;
    setMessage('');
    setError('');
    try {
      await adminApi.authRequest(`/categories/${category.id}`, { method: 'DELETE' });
      setMessage('Category deleted.');
    } catch (err) {
      setError(err.message);
    }
    loadCategories();
  };

  return (
    <>
      <header className="banner banner-row">
        <div>
          <h1>Service Categories</h1>
          <p>The services that workshops can offer.</p>
        </div>
        <button type="button" className="banner-button" onClick={() => open({})}>
          + Add category
        </button>
      </header>

      {message && (
        <p className="success" role="status">
          {message}
        </p>
      )}
      {error && (
        <p className="error spaced" role="alert">
          {error}
        </p>
      )}
      {!categories && !error && <p className="muted">Loading categories…</p>}
      {categories?.length === 0 && (
        <section className="card">
          No categories yet. Add your first one, for example “General Service”.
        </section>
      )}

      {categories?.length > 0 && (
        <section className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Workshops</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td data-label="Category">
                    <strong>{c.name}</strong>
                    <div className="muted small">{c.description}</div>
                  </td>
                  <td data-label="Workshops">{c.workshopCount}</td>
                  <td data-label="Status">
                    <span className={c.isActive ? 'status on' : 'status off'}>
                      {c.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button type="button" className="link-button" onClick={() => open(c)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="link-button danger"
                        onClick={() => handleDelete(c)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {editing && (
        <Modal title={editing.id ? 'Edit category' : 'Add category'} onClose={() => setEditing(null)}>
          <CategoryForm category={editing} onSaved={handleSaved} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </>
  );
}
