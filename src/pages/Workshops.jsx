import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { adminApi } from '../api.js';
import AssignServices from '../components/AssignServices.jsx';
import Modal from '../components/Modal.jsx';
import WorkshopForm from '../components/WorkshopForm.jsx';
import WorkshopLogo from '../components/WorkshopLogo.jsx';
import { formatHours } from '../format.js';

export default function Workshops() {
  const { state } = useLocation();
  const [workshops, setWorkshops] = useState(null);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [assigning, setAssigning] = useState(null); // the workshop whose services are open
  const [message, setMessage] = useState(state?.message ?? '');
  const [warning, setWarning] = useState(state?.warning ?? '');

  const loadWorkshops = useCallback(() => {
    adminApi
      .authRequest('/workshops')
      .then((data) => {
        setWorkshops(data.workshops);
        setError('');
      })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(loadWorkshops, [loadWorkshops]);

  const handleCreated = (logoWarning) => {
    setAdding(false);
    setWarning(logoWarning);
    setMessage(
      `Workshop created. Give the manager their email and password; they log in at ${window.location.origin}/manager/login`,
    );
    loadWorkshops();
  };

  const handleAssigned = () => {
    setMessage(`Services saved for ${assigning.name}.`);
    setWarning('');
    setAssigning(null);
    loadWorkshops();
  };

  return (
    <>
      <header className="banner banner-row">
        <div>
          <h1>Workshops</h1>
          <p>Workshops and their manager logins.</p>
        </div>
        <button
          type="button"
          className="banner-button"
          onClick={() => {
            setMessage('');
            setWarning('');
            setAdding(true);
          }}
        >
          + Add workshop
        </button>
      </header>

      {message && (
        <p className="success" role="status">
          {message}
        </p>
      )}
      {warning && (
        <p className="warning" role="alert">
          {warning}
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!workshops && !error && <p className="muted">Loading workshops…</p>}
      {workshops?.length === 0 && (
        <section className="card">No workshops yet. Add your first one.</section>
      )}

      {workshops?.length > 0 && (
        <section className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Workshop</th>
                <th>Phone</th>
                <th>Manager</th>
                <th>Services</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {workshops.map((w) => (
                <tr key={w.id}>
                  <td data-label="Workshop">
                    <div className="name-cell">
                      <WorkshopLogo url={w.logoUrl} name={w.name} />
                      <div>
                        <strong>{w.name}</strong>
                        <div className="muted small">{w.city}</div>
                        <div className="muted small">{formatHours(w.openingTime, w.closingTime)}</div>
                      </div>
                    </div>
                  </td>
                  <td data-label="Phone">{w.phone}</td>
                  <td data-label="Manager">
                    {w.manager.name}
                    <div className="muted small">{w.manager.email}</div>
                  </td>
                  <td data-label="Services">
                    <div className="small">
                      {w.serviceCategories.map((c) => c.name).join(', ') || (
                        <span className="muted">None selected</span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="link-button small"
                      onClick={() => {
                        setMessage('');
                        setAssigning(w);
                      }}
                    >
                      Assign services
                    </button>
                  </td>
                  <td data-label="Status">
                    <span className={w.isActive ? 'status on' : 'status off'}>
                      {w.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td>
                    <Link to={`/admin/workshops/${w.id}`}>Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {assigning && (
        <Modal title={`Services for ${assigning.name}`} onClose={() => setAssigning(null)}>
          <AssignServices
            workshop={assigning}
            onSaved={handleAssigned}
            onCancel={() => setAssigning(null)}
          />
        </Modal>
      )}

      {adding && (
        <Modal title="Add workshop" onClose={() => setAdding(false)}>
          <WorkshopForm onSaved={handleCreated} onCancel={() => setAdding(false)} />
        </Modal>
      )}
    </>
  );
}
