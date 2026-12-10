import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { managerApi } from '../api.js';
import Modal from '../components/Modal.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { BOOKING_STATUS, formatDate, formatDay, formatTime } from '../format.js';

const TABS = [
  ['open', 'Open'],
  ['checked_in', 'Checked in'],
  ['declined', 'Declined'],
  ['cancelled', 'Cancelled by customer'],
  ['', 'All'],
];

// Asks for a message, then sends it with the booking action.
function ReplyForm({ required, label, submit, onDone, onCancel }) {
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await submit(reply);
      onDone();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="fields">
        <label className="wide">
          {label}
          <textarea rows={3} maxLength={300} required={required} value={reply} onChange={(e) => setReply(e.target.value)} />
        </label>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Saving…' : 'Send'}
        </button>
        <button type="button" className="link-button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function Bookings() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('open');
  const [data, setData] = useState(null);
  const [version, setVersion] = useState(0);
  const [asking, setAsking] = useState(null); // { booking, action: 'confirm' | 'decline' }
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let outdated = false;
    managerApi
      .authRequest(`/bookings?${new URLSearchParams({ status: filter })}`)
      .then((result) => {
        if (outdated) return;
        setData(result);
        setError('');
      })
      .catch((err) => !outdated && setError(err.message));
    return () => {
      outdated = true;
    };
  }, [filter, version]);

  const bookings = data?.bookings;
  const reload = () => setVersion((v) => v + 1);

  const done = (text) => {
    setAsking(null);
    setMessage(text);
    reload();
  };

  return (
    <>
      <header className="banner">
        <h1>Bookings</h1>
        <p>Customers who asked to bring a vehicle in.</p>
      </header>

      <div className="tabs" role="tablist" aria-label="Show bookings">
        {TABS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={filter === value}
            className={filter === value ? 'tab active' : 'tab'}
            onClick={() => {
              setFilter(value);
              setMessage('');
              setData(null);
            }}
          >
            {label}
          </button>
        ))}
      </div>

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
      {!data && !error && <p className="muted">Loading bookings…</p>}
      {bookings?.length === 0 && <section className="card">No bookings here.</section>}

      <div className="stack">
        {bookings?.map((b) => (
          <section className="card booking" key={b.id}>
            <div className="booking-head">
              <div>
                <h2>
                  {b.regNumber} <span className="muted">· {b.make} {b.model}</span>
                </h2>
                <p className="muted small">
                  {b.customerName} · {b.customerMobile}
                </p>
              </div>
              <StatusBadge map={BOOKING_STATUS} value={b.status} />
            </div>
            <dl className="inline">
              <div>
                <dt>Wants to come</dt>
                <dd>
                  {formatDay(b.preferredDate)}
                  {b.preferredTime && `, ${formatTime(b.preferredTime)}`}
                  {b.preferredDate === data.today && b.status !== 'checked_in' && <span className="tag today">Today</span>}
                </dd>
              </div>
              <div>
                <dt>Services</dt>
                <dd>{b.services.length ? b.services.join(', ') : '—'}</dd>
              </div>
              <div>
                <dt>Requested</dt>
                <dd>{formatDate(b.createdAt)}</dd>
              </div>
            </dl>
            {b.description && <p className="note">{b.description}</p>}
            {b.reply && (
              <p className="muted small">
                Your reply: {b.reply}
              </p>
            )}

            <div className="row-actions">
              {b.status === 'requested' && (
                <button type="button" className="primary small-button" onClick={() => setAsking({ booking: b, action: 'confirm' })}>
                  Confirm
                </button>
              )}
              {['requested', 'confirmed'].includes(b.status) && (
                <>
                  <button type="button" className="primary small-button" onClick={() => navigate(`/manager/job-cards/new?booking=${b.id}`)}>
                    Check in vehicle
                  </button>
                  <button type="button" className="link-button danger" onClick={() => setAsking({ booking: b, action: 'decline' })}>
                    Decline
                  </button>
                </>
              )}
              {b.jobCardId && <Link to={`/manager/job-cards/${b.jobCardId}`}>Open job card</Link>}
            </div>
          </section>
        ))}
      </div>

      {asking && (
        <Modal
          title={asking.action === 'confirm' ? `Confirm ${asking.booking.regNumber}` : `Decline ${asking.booking.regNumber}`}
          onClose={() => setAsking(null)}
        >
          <ReplyForm
            required={asking.action === 'decline'}
            label={asking.action === 'confirm' ? 'Message for the customer (optional)' : 'Why are you declining? The customer will read this.'}
            submit={(reply) => managerApi.authRequest(`/bookings/${asking.booking.id}/${asking.action}`, { method: 'POST', body: { reply } })}
            onDone={() => done(asking.action === 'confirm' ? 'Booking confirmed.' : 'Booking declined.')}
            onCancel={() => setAsking(null)}
          />
        </Modal>
      )}
    </>
  );
}
