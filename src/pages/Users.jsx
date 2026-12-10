import { useEffect, useState } from 'react';
import { adminApi } from '../api.js';
import CustomerForm from '../components/CustomerForm.jsx';
import Modal from '../components/Modal.jsx';
import { formatDate } from '../format.js';

export default function Users() {
  const [data, setData] = useState(null); // { customers, total, page, pages }
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0); // raise it to load the list again
  // null = popup closed, {} = adding, a user = editing them
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');

  const reload = () => setVersion((v) => v + 1);

  useEffect(() => {
    let outdated = false;
    // The short wait avoids a request for every letter typed in the search box.
    const timer = setTimeout(() => {
      adminApi
        .authRequest(`/customers?${new URLSearchParams({ q: search, page })}`)
        .then((result) => {
          if (outdated) return;
          setData(result);
          // The server moves us back if, say, the last user on a page was deleted.
          setPage(result.page);
          setLoadError('');
        })
        .catch((err) => !outdated && setLoadError(err.message));
    }, 250);
    return () => {
      outdated = true;
      clearTimeout(timer);
    };
  }, [search, page, version]);

  const clearNotices = () => {
    setMessage('');
    setError('');
  };

  // Used by the Block and Delete buttons.
  const act = async (path, options, success) => {
    clearNotices();
    try {
      await adminApi.authRequest(path, options);
      setMessage(success);
    } catch (err) {
      setError(err.message);
    }
    reload();
  };

  const toggleActive = (c) => {
    if (c.isActive && !window.confirm(`Block ${c.name}? They will be logged out and cannot log in.`)) return;
    act(
      `/customers/${c.id}`,
      { method: 'PUT', body: { isActive: !c.isActive } },
      c.isActive ? `${c.name} is blocked.` : `${c.name} can log in again.`,
    );
  };

  const handleDelete = (c) => {
    if (!window.confirm(`Delete the account of ${c.name} (${c.mobile})? This cannot be undone.`)) return;
    act(`/customers/${c.id}`, { method: 'DELETE' }, 'Account deleted.');
  };

  const open = (user) => {
    clearNotices();
    setEditing(user);
  };

  const handleSaved = () => {
    clearNotices();
    if (editing.id) {
      setMessage('User updated.');
    } else {
      setMessage(`User added. They log in at ${window.location.origin}/customer/login`);
      // New users are listed first, so go there to show this one.
      setSearch('');
      setPage(1);
    }
    setEditing(null);
    reload();
  };

  const customers = data?.customers;

  return (
    <>
      <header className="banner banner-row">
        <div>
          <h1>Users</h1>
          <p>Your customer accounts.</p>
        </div>
        <button type="button" className="banner-button" onClick={() => open({})}>
          + Add user
        </button>
      </header>

      <input
        type="search"
        className="search"
        aria-label="Search users"
        placeholder="Search by name, mobile or email"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
      />

      {message && (
        <p className="success" role="status">
          {message}
        </p>
      )}
      {(error || loadError) && (
        <p className="error spaced" role="alert">
          {error || loadError}
        </p>
      )}
      {!data && !loadError && <p className="muted">Loading users…</p>}
      {customers?.length === 0 && (
        <section className="card">{search ? 'No user matches your search.' : 'No users yet.'}</section>
      )}

      {customers?.length > 0 && (
        <section className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Mobile</th>
                <th>Joined</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td data-label="Name">
                    <strong>{c.name}</strong>
                    <div className="muted small">{c.email}</div>
                  </td>
                  <td data-label="Mobile">
                    {c.mobile}
                    <div className="muted small">{c.isMobileVerified ? 'Verified' : 'Not verified'}</div>
                  </td>
                  <td data-label="Joined">{formatDate(c.joinedAt)}</td>
                  <td data-label="Status">
                    <span className={c.isActive ? 'status on' : 'status off'}>
                      {c.isActive ? 'Active' : 'Blocked'}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="link-button"
                        onClick={() => open(c)}
                      >
                        Edit
                      </button>
                      <button type="button" className="link-button" onClick={() => toggleActive(c)}>
                        {c.isActive ? 'Block' : 'Unblock'}
                      </button>
                      <button type="button" className="link-button danger" onClick={() => handleDelete(c)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pager">
            <span className="muted small">
              {data.total} {data.total === 1 ? 'user' : 'users'}
              {data.pages > 1 && ` · page ${data.page} of ${data.pages}`}
            </span>
            {data.pages > 1 && (
              <div className="row-actions">
                <button
                  type="button"
                  className="link-button"
                  disabled={data.page <= 1}
                  onClick={() => setPage(data.page - 1)}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="link-button"
                  disabled={data.page >= data.pages}
                  onClick={() => setPage(data.page + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {editing && (
        <Modal title={editing.id ? 'Edit user' : 'Add user'} onClose={() => setEditing(null)}>
          <CustomerForm customer={editing} onSaved={handleSaved} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </>
  );
}
