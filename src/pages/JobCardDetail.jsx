import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { managerApi } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import Modal from '../components/Modal.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import {
  FUEL_TYPES,
  GST_RATES,
  JOB_STATUS,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  formatDate,
  formatDateTime,
  formatDay,
  formatMoney,
  methodName,
  todayInIndia,
} from '../format.js';

const ACTIONS = {
  in_progress: { received: 'Start work', ready: 'Back to in progress' },
  ready: { received: 'Mark ready', in_progress: 'Mark ready' },
  delivered: { ready: 'Mark delivered' },
  cancelled: { received: 'Cancel job', in_progress: 'Cancel job', ready: 'Cancel job' },
};

// "ABCDEFGH" -> "ABCD-EFGH"
const showCode = (code) => `${code.slice(0, 4)}-${code.slice(4)}`;

const toPaise = (value) => Math.round(Number(value || 0) * 100);

// The same sums the server does, so the bill can be shown while it is being typed.
function totals(lines, discount) {
  let subtotal = 0;
  let tax = 0;
  for (const line of lines) {
    const amount = Math.round((Number(line.quantity) || 0) * toPaise(line.unitPrice));
    subtotal += amount;
    tax += Math.round((amount * Number(line.gstPercent || 0)) / 100);
  }
  const gross = subtotal + tax;
  return {
    subtotal: subtotal / 100,
    tax: tax / 100,
    total: Math.max(0, gross - toPaise(discount)) / 100,
    tooBig: toPaise(discount) > gross,
  };
}

const blankLine = (kind) => ({ key: crypto.randomUUID(), kind, name: '', quantity: '1', unitPrice: '', gstPercent: '0' });

const linesOf = (job) =>
  job.items.map((i) => ({
    key: i.id,
    kind: i.kind,
    name: i.name,
    quantity: String(i.quantity),
    unitPrice: String(i.unitPrice),
    gstPercent: String(i.gstPercent),
  }));

function Notice({ error, message }) {
  return (
    <>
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
    </>
  );
}

// Changing the status, with a note the customer will read.
function StatusForm({ job, status, onSaved, onCancel }) {
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { job: updated } = await managerApi.authRequest(`/job-cards/${job.id}/status`, {
        method: 'POST',
        body: { status, note },
      });
      onSaved(updated);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      {status === 'delivered' && job.balance > 0 && (
        <p className="warning">{formatMoney(job.balance)} is still unpaid. You can collect it after delivery.</p>
      )}
      {status === 'cancelled' && <p className="warning">A cancelled job cannot be changed again.</p>}
      <div className="fields">
        <label className="wide">
          Note for the customer (optional)
          <textarea rows={3} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button type="submit" className={status === 'cancelled' ? 'primary danger-button' : 'primary'} disabled={busy}>
          {busy ? 'Saving…' : `Yes, ${JOB_STATUS[status][0].toLowerCase()}`}
        </button>
        <button type="button" className="link-button" onClick={onCancel}>
          Back
        </button>
      </div>
    </form>
  );
}

// Correcting what was written when the vehicle came in.
function DetailsForm({ job, onSaved, onCancel }) {
  const [form, setForm] = useState({
    customerName: job.customerName,
    customerMobile: job.customerMobile,
    odometer: job.odometer ?? '',
    complaint: job.complaint,
    mechanic: job.mechanic,
    estimatedReady: job.estimatedReady,
  });
  const [categories, setCategories] = useState([]);
  const [serviceIds, setServiceIds] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (field) => (event) => setForm((f) => ({ ...f, [field]: event.target.value }));

  useEffect(() => {
    managerApi.authRequest('/categories').then((data) => {
      const offered = data.categories.filter((c) => c.offered);
      setCategories(offered);
      setServiceIds(offered.filter((c) => job.services.includes(c.name)).map((c) => c.id));
    }).catch((err) => setError(err.message));
  }, [job.services]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { job: updated } = await managerApi.authRequest(`/job-cards/${job.id}`, {
        method: 'PUT',
        body: { ...form, ...(serviceIds && { serviceIds }) },
      });
      onSaved(updated);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="fields">
        <label>
          Owner name
          <input required maxLength={100} value={form.customerName} onChange={set('customerName')} />
        </label>
        <label>
          Owner mobile
          <input required type="tel" maxLength={16} value={form.customerMobile} onChange={set('customerMobile')} />
        </label>
        <label>
          Odometer in km
          <input type="number" min="0" max="9999999" value={form.odometer} onChange={set('odometer')} />
        </label>
        <label>
          Mechanic
          <input maxLength={100} value={form.mechanic} onChange={set('mechanic')} />
        </label>
        <label>
          Expected ready by
          <input type="date" min={todayInIndia()} value={form.estimatedReady} onChange={set('estimatedReady')} />
        </label>
        <label className="wide">
          What is wrong, or what was asked for
          <textarea required rows={3} maxLength={1000} value={form.complaint} onChange={set('complaint')} />
        </label>
      </div>
      {categories.length > 0 && serviceIds && (
        <div className="picker">
          {categories.map((c) => (
            <label key={c.id} className="check">
              <input
                type="checkbox"
                checked={serviceIds.includes(c.id)}
                onChange={(e) =>
                  setServiceIds((ids) => (e.target.checked ? [...ids, c.id] : ids.filter((other) => other !== c.id)))
                }
              />
              {c.name}
            </label>
          ))}
        </div>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save changes'}
        </button>
        <button type="button" className="link-button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

// Parts and labour, typed in like a bill. Saved all at once.
function BillEditor({ job, onSaved }) {
  const editable = ['received', 'in_progress', 'ready'].includes(job.status);
  const [lines, setLines] = useState(() => linesOf(job));
  const [discount, setDiscount] = useState(job.discount ? String(job.discount) : '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Shown again from the server after the bill is saved. A payment or status change
  // leaves it alone, so typing in progress is not lost.
  const serverBill = JSON.stringify([job.items, job.discount]);
  useEffect(() => {
    setLines(linesOf(job));
    setDiscount(job.discount ? String(job.discount) : '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverBill]);

  const shown = totals(lines, discount);
  const change = (key, field, value) => setLines((all) => all.map((l) => (l.key === key ? { ...l, [field]: value } : l)));

  const save = async () => {
    setError('');
    setBusy(true);
    try {
      // Rows left completely empty are ignored.
      const filled = lines.filter((l) => l.name.trim() || l.unitPrice !== '');
      const { job: updated } = await managerApi.authRequest(`/job-cards/${job.id}/bill`, {
        method: 'PUT',
        body: {
          discount: discount === '' ? 0 : Number(discount),
          items: filled.map((l) => ({
            kind: l.kind,
            name: l.name,
            quantity: Number(l.quantity),
            unitPrice: l.unitPrice === '' ? '' : Number(l.unitPrice),
            gstPercent: Number(l.gstPercent),
          })),
        },
      });
      onSaved(updated, 'Bill saved.');
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  const dirty = editable && JSON.stringify([lines.map(({ key, ...rest }) => rest), discount]) !==
    JSON.stringify([linesOf(job).map(({ key, ...rest }) => rest), job.discount ? String(job.discount) : '']);

  if (!editable) {
    return (
      <>
        {job.items.length === 0 ? (
          <p className="muted">Nothing was billed.</p>
        ) : (
          <table className="table bill-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
                <th>GST</th>
                <th className="num">Amount</th>
              </tr>
            </thead>
            <tbody>
              {job.items.map((i) => (
                <tr key={i.id}>
                  <td data-label="Item">
                    {i.name} <span className="muted small">({i.kind})</span>
                  </td>
                  <td data-label="Qty">{i.quantity}</td>
                  <td data-label="Price">{formatMoney(i.unitPrice)}</td>
                  <td data-label="GST">{i.gstPercent}%</td>
                  <td data-label="Amount" className="num">
                    {formatMoney(i.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Totals subtotal={job.subtotal} tax={job.tax} discount={job.discount} total={job.total} />
      </>
    );
  }

  return (
    <>
      {lines.length > 0 && (
        <table className="table bill-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Item</th>
              <th>Qty</th>
              <th>Price (₹)</th>
              <th>GST</th>
              <th className="num">Amount</th>
              <th>
                <span className="sr-only">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l, index) => (
              <tr key={l.key}>
                <td data-label="Type">
                  <select aria-label={`Type of line ${index + 1}`} value={l.kind} onChange={(e) => change(l.key, 'kind', e.target.value)}>
                    <option value="part">Part</option>
                    <option value="labour">Labour</option>
                  </select>
                </td>
                <td data-label="Item">
                  <input aria-label={`Item ${index + 1}`} maxLength={120} placeholder={l.kind === 'part' ? 'Brake pad set' : 'Fitting charge'} value={l.name} onChange={(e) => change(l.key, 'name', e.target.value)} />
                </td>
                <td data-label="Qty">
                  <input aria-label={`Quantity ${index + 1}`} type="number" min="0.01" step="any" value={l.quantity} onChange={(e) => change(l.key, 'quantity', e.target.value)} />
                </td>
                <td data-label="Price (₹)">
                  <input aria-label={`Price ${index + 1}`} type="number" min="0" step="0.01" value={l.unitPrice} onChange={(e) => change(l.key, 'unitPrice', e.target.value)} />
                </td>
                <td data-label="GST">
                  <select aria-label={`GST ${index + 1}`} value={l.gstPercent} onChange={(e) => change(l.key, 'gstPercent', e.target.value)}>
                    {GST_RATES.map((rate) => (
                      <option key={rate} value={rate}>
                        {rate}%
                      </option>
                    ))}
                  </select>
                </td>
                <td data-label="Amount" className="num">
                  {formatMoney(Math.round((Number(l.quantity) || 0) * toPaise(l.unitPrice)) / 100)}
                </td>
                <td>
                  <button type="button" className="link-button danger" onClick={() => setLines((all) => all.filter((x) => x.key !== l.key))}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {lines.length === 0 && <p className="muted">No parts or labour added yet.</p>}

      <div className="row-actions no-print add-lines">
        <button type="button" className="link-button" onClick={() => setLines((all) => [...all, blankLine('part')])}>
          + Add part
        </button>
        <button type="button" className="link-button" onClick={() => setLines((all) => [...all, blankLine('labour')])}>
          + Add labour
        </button>
      </div>

      <label className="discount no-print">
        Discount (₹, taken off the final amount)
        <input type="number" min="0" step="0.01" value={discount} onChange={(e) => setDiscount(e.target.value)} />
      </label>

      <Totals subtotal={shown.subtotal} tax={shown.tax} discount={Number(discount) || 0} total={shown.total} />
      {shown.tooBig && <p className="error">The discount is more than the bill.</p>}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="actions no-print">
        <button type="button" className="primary" disabled={busy || !dirty} onClick={save}>
          {busy ? 'Saving…' : 'Save bill'}
        </button>
        {dirty && <span className="muted small">You have unsaved changes.</span>}
      </div>
    </>
  );
}

function Totals({ subtotal, tax, discount, total }) {
  return (
    <dl className="totals">
      <div>
        <dt>Parts and labour</dt>
        <dd>{formatMoney(subtotal)}</dd>
      </div>
      <div>
        <dt>GST</dt>
        <dd>{formatMoney(tax)}</dd>
      </div>
      {discount > 0 && (
        <div>
          <dt>Discount</dt>
          <dd>− {formatMoney(discount)}</dd>
        </div>
      )}
      <div className="grand">
        <dt>Total</dt>
        <dd>{formatMoney(total)}</dd>
      </div>
    </dl>
  );
}

function PaymentForm({ job, onSaved }) {
  const [amount, setAmount] = useState(String(job.balance));
  const [method, setMethod] = useState('cash');
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // After a payment the box offers what is still due.
  useEffect(() => setAmount(String(job.balance)), [job.balance]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { job: updated } = await managerApi.authRequest(`/job-cards/${job.id}/payments`, {
        method: 'POST',
        body: { amount: Number(amount), method, reference, note },
      });
      setReference('');
      setNote('');
      onSaved(updated, 'Payment recorded.');
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  return (
    <form className="form no-print" onSubmit={handleSubmit}>
      <div className="fields">
        <label>
          Amount received (₹)
          <input required type="number" min="0.01" max={job.balance} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
        <label>
          Paid by
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            {PAYMENT_METHODS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Reference (optional)
          <input maxLength={60} placeholder="UPI or cheque number" value={reference} onChange={(e) => setReference(e.target.value)} />
        </label>
        <label>
          Note (optional)
          <input maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Saving…' : 'Record payment'}
        </button>
      </div>
    </form>
  );
}

function UpdateForm({ job, onSaved }) {
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { job: updated } = await managerApi.authRequest(`/job-cards/${job.id}/notes`, { method: 'POST', body: { note } });
      setNote('');
      onSaved(updated, 'Update posted. The customer can read it.');
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  return (
    <form className="form update-form" onSubmit={handleSubmit}>
      <label>
        Message for the customer
        <textarea rows={2} required maxLength={300} placeholder="For example: new pads arrived, work will finish by 5 pm" value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Posting…' : 'Post update'}
        </button>
      </div>
    </form>
  );
}

export default function JobCardDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { workshop } = user;
  const [job, setJob] = useState(null);
  const [dialog, setDialog] = useState(null); // { type: 'status', status } or { type: 'details' }
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    managerApi
      .authRequest(`/job-cards/${id}`)
      .then((data) => setJob(data.job))
      .catch((err) => setError(err.message));
  }, [id]);

  const saved = (updated, text = '') => {
    setJob(updated);
    setDialog(null);
    setMessage(text);
    setError('');
  };

  const codeAction = async (path, text, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setError('');
    try {
      const { job: updated } = await managerApi.authRequest(`/job-cards/${job.id}/${path}`, { method: 'POST' });
      saved(updated, text);
    } catch (err) {
      setError(err.message);
    }
  };

  if (!job) {
    return (
      <>
        <header className="banner">
          <h1>Job card</h1>
        </header>
        <Notice error={error} />
        {!error && <p className="muted">Loading…</p>}
        {error && <Link to="/manager/job-cards">Back to job cards</Link>}
      </>
    );
  }

  const open = ['received', 'in_progress', 'ready'].includes(job.status);
  const v = job.vehicle;
  const fuel = FUEL_TYPES.find(([value]) => value === v.fuelType)?.[1];

  return (
    <>
      <header className="banner banner-row">
        <div>
          <h1>
            {job.label} · {v.regNumber}
          </h1>
          <p>
            {v.make} {v.model} · {job.customerName}
          </p>
        </div>
        <div className="badges">
          <StatusBadge map={JOB_STATUS} value={job.status} />
          <StatusBadge map={PAYMENT_STATUS} value={job.paymentStatus} />
        </div>
      </header>

      <div className="no-print">
        <Link to="/manager/job-cards" className="small">
          ← All job cards
        </Link>
      </div>
      <Notice error={error} message={message} />

      {/* Only on paper: who the bill is from and for. */}
      <section className="print-only invoice-head">
        <h2>{workshop.name}</h2>
        <p>
          {workshop.address}, {workshop.city} {workshop.pincode}
          <br />
          Phone {workshop.phone}
          {workshop.gstin && ` · GSTIN ${workshop.gstin}`}
        </p>
        <p>
          <strong>
            Bill for {job.label}
          </strong>{' '}
          · {formatDate(job.createdAt)}
          <br />
          {job.customerName}, {job.customerMobile}
          <br />
          {v.regNumber} · {v.make} {v.model}
        </p>
      </section>

      {!job.hasAccount && job.claimCode && job.status !== 'cancelled' && (
        <section className="card code-box no-print">
          <p>
            Give this code to <strong>{job.customerName}</strong>. They type it in their account (My jobs, then “Add a job”) to follow this job online.
          </p>
          <strong className="code">{showCode(job.claimCode)}</strong>
          <button type="button" className="link-button" onClick={() => codeAction('claim-code', 'New code made. The old one no longer works.', 'Make a new code? The old one will stop working.')}>
            Make a new code
          </button>
        </section>
      )}

      <div className="cards-grid two no-print">
        <section className="card details">
          <div className="card-head">
            <h2>Vehicle and owner</h2>
            {open && (
              <button type="button" className="link-button" onClick={() => setDialog({ type: 'details' })}>
                Edit
              </button>
            )}
          </div>
          <dl>
            {[
              ['Vehicle', `${v.make} ${v.model}${v.year ? ` (${v.year})` : ''}${fuel ? `, ${fuel}` : ''}`],
              ['Registration', v.regNumber],
              ['Odometer', job.odometer != null ? `${job.odometer.toLocaleString('en-IN')} km` : ''],
              ['Owner', `${job.customerName}, ${job.customerMobile}`],
              ['Mechanic', job.mechanic],
              ['Expected ready', formatDay(job.estimatedReady)],
              ['Came in', `${formatDateTime(job.createdAt)} (${job.source === 'booking' ? 'booking' : 'walk-in'})`],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value || '—'}</dd>
              </div>
            ))}
          </dl>
          <p className="muted small">
            {job.hasAccount ? (
              <>
                Linked to the customer’s account, so they can follow this job.{' '}
                <button type="button" className="link-button danger" onClick={() => codeAction('unlink', 'Unlinked. A new code was made.', 'Unlink this job from the customer’s account? They will no longer see it.')}>
                  Unlink
                </button>
              </>
            ) : (
              'Not linked to an account yet.'
            )}
          </p>
        </section>

        <section className="card details">
          <h2>Work</h2>
          <dl>
            <div>
              <dt>Problem or work asked for</dt>
              <dd className="pre">{job.complaint}</dd>
            </div>
            <div>
              <dt>Services</dt>
              <dd>{job.services.length ? job.services.join(', ') : '—'}</dd>
            </div>
          </dl>
          {open && (
            <div className="row-actions status-actions">
              {job.nextStatuses.map((status) => (
                <button
                  key={status}
                  type="button"
                  className={status === 'cancelled' ? 'link-button danger' : 'primary small-button'}
                  onClick={() => setDialog({ type: 'status', status })}
                >
                  {ACTIONS[status][job.status]}
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="card no-print">
        <h2>Progress</h2>
        {open && <UpdateForm job={job} onSaved={saved} />}
        <ol className="timeline">
          {[...job.history].reverse().map((h, index) => (
            <li key={`${h.at}-${index}`}>
              <StatusBadge map={JOB_STATUS} value={h.status} />
              <span className="muted small">{formatDateTime(h.at)}</span>
              {h.note && <p>{h.note}</p>}
            </li>
          ))}
        </ol>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Bill</h2>
          <button type="button" className="link-button no-print" onClick={() => window.print()}>
            Print bill
          </button>
        </div>
        <BillEditor job={job} onSaved={saved} />
      </section>

      <section className="card">
        <h2>Payments</h2>
        {job.payments.length > 0 && (
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Paid by</th>
                <th>Details</th>
                <th className="num">Amount</th>
              </tr>
            </thead>
            <tbody>
              {job.payments.map((p) => (
                <tr key={p.id}>
                  <td data-label="Date">{formatDateTime(p.at)}</td>
                  <td data-label="Paid by">{methodName(p.method)}</td>
                  <td data-label="Details">{[p.reference, p.note].filter(Boolean).join(' · ') || '—'}</td>
                  <td data-label="Amount" className="num">
                    {formatMoney(p.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <dl className="totals">
          <div>
            <dt>Bill total</dt>
            <dd>{formatMoney(job.total)}</dd>
          </div>
          <div>
            <dt>Paid</dt>
            <dd>{formatMoney(job.paid)}</dd>
          </div>
          <div className="grand">
            <dt>Balance due</dt>
            <dd>{formatMoney(job.balance)}</dd>
          </div>
        </dl>
        {job.status !== 'cancelled' && job.balance > 0 && <PaymentForm job={job} onSaved={saved} />}
        {job.status !== 'cancelled' && job.total === 0 && (
          <p className="muted no-print">Add parts and labour to the bill before taking a payment.</p>
        )}
      </section>

      {dialog?.type === 'status' && (
        <Modal title={ACTIONS[dialog.status][job.status]} onClose={() => setDialog(null)}>
          <StatusForm job={job} status={dialog.status} onSaved={(updated) => saved(updated, 'Status updated.')} onCancel={() => setDialog(null)} />
        </Modal>
      )}
      {dialog?.type === 'details' && (
        <Modal title="Edit job details" onClose={() => setDialog(null)}>
          <DetailsForm job={job} onSaved={(updated) => saved(updated, 'Details saved.')} onCancel={() => setDialog(null)} />
        </Modal>
      )}
    </>
  );
}
