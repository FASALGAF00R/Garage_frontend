import { useState } from 'react';
import { adminApi } from '../api.js';
import PasswordInput from './PasswordInput.jsx';

// "customer" is empty when adding, or the one being edited.
export default function CustomerForm({ customer, onSaved, onCancel }) {
  const { id } = customer;
  const [name, setName] = useState(customer.name ?? '');
  const [mobile, setMobile] = useState(customer.mobile ?? '');
  const [email, setEmail] = useState(customer.email ?? '');
  const [password, setPassword] = useState('');
  const [isActive, setIsActive] = useState(customer.isActive ?? true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await adminApi.authRequest(id ? `/customers/${id}` : '/customers', {
        method: id ? 'PUT' : 'POST',
        body: { name, mobile, email, password, isActive },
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
        <label>
          Full name
          <input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Mobile number (used to log in)
          <input required type="tel" maxLength={16} value={mobile} onChange={(e) => setMobile(e.target.value)} />
        </label>
        <label>
          Email (optional)
          <input type="email" maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          {id ? 'New password (leave empty to keep)' : 'Password (6 characters or more)'}
          <PasswordInput
            required={!id}
            autoComplete="new-password"
            minLength={6}
            maxLength={128}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
      </div>

      {id ? (
        <>
          <p className="muted small">
            Changing the mobile number or password logs this user out. Before doing it for someone who
            asks, check that they really own the account.
          </p>
          <label className="check">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
            Active (can log in)
          </label>
        </>
      ) : (
        <p className="muted small">Tell the customer this password. They log in with their mobile number.</p>
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="actions">
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Saving…' : id ? 'Save changes' : 'Add user'}
        </button>
        <button type="button" className="link-button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
