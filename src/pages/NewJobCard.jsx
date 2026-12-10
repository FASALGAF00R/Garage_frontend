import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { managerApi } from '../api.js';
import { FUEL_TYPES, todayInIndia } from '../format.js';

const EMPTY = {
  regNumber: '',
  make: '',
  model: '',
  year: '',
  fuelType: '',
  ownerName: '',
  ownerMobile: '',
  odometer: '',
  complaint: '',
  mechanic: '',
  estimatedReady: '',
};

// Takes a vehicle in: who owns it, what is wrong, what should be done.
export default function NewJobCard() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const bookingId = params.get('booking');

  const [form, setForm] = useState(EMPTY);
  const [serviceIds, setServiceIds] = useState([]);
  const [categories, setCategories] = useState(null);
  const [booking, setBooking] = useState(null);
  const [known, setKnown] = useState(null); // the vehicle found for this registration number
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (field) => (event) => setForm((f) => ({ ...f, [field]: event.target.value }));

  // The services this workshop offers, and the booking being checked in (if any).
  useEffect(() => {
    let outdated = false;
    Promise.all([managerApi.authRequest('/categories'), bookingId ? managerApi.authRequest(`/bookings/${bookingId}`) : null])
      .then(([cats, bk]) => {
        if (outdated) return;
        const offered = cats.categories.filter((c) => c.offered);
        setCategories(offered);
        if (!bk) return;
        const b = bk.booking;
        setBooking(b);
        setServiceIds(offered.filter((c) => b.services.includes(c.name)).map((c) => c.id));
        setForm((f) => ({
          ...f,
          regNumber: b.regNumber,
          make: b.make,
          model: b.model,
          ownerName: b.customerName,
          ownerMobile: b.customerMobile,
          complaint: b.description || (b.services.length ? b.services.join(', ') : ''),
        }));
        lookup(b.regNumber, true);
      })
      .catch((err) => !outdated && setError(err.message));
    return () => {
      outdated = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingId]);

  // A vehicle the workshop has seen before comes back with its details filled in.
  // "keepOwner" is for bookings, where the owner is the person who booked.
  const lookup = async (reg, keepOwner = false) => {
    if (reg.trim().length < 4) return;
    try {
      const { vehicle } = await managerApi.authRequest(`/vehicles/lookup?${new URLSearchParams({ reg })}`);
      setKnown(vehicle);
      if (!vehicle) return;
      setForm((f) => ({
        ...f,
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year ? String(vehicle.year) : '',
        fuelType: vehicle.fuelType,
        ...(keepOwner ? {} : { ownerName: vehicle.ownerName, ownerMobile: vehicle.ownerMobile }),
      }));
    } catch {
      setKnown(null);
    }
  };

  // Coming from a vehicle's page: start with that vehicle.
  const regParam = params.get('reg');
  useEffect(() => {
    if (!regParam || bookingId) return;
    setForm((f) => ({ ...f, regNumber: regParam }));
    lookup(regParam);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regParam]);

  const toggleService = (id, checked) =>
    setServiceIds((ids) => (checked ? [...ids, id] : ids.filter((other) => other !== id)));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { job } = await managerApi.authRequest('/job-cards', {
        method: 'POST',
        body: { ...form, serviceIds, ...(bookingId && { bookingId }) },
      });
      navigate(`/manager/job-cards/${job.id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <>
      <header className="banner">
        <h1>{booking ? 'Check in booking' : 'New job card'}</h1>
        <p>{booking ? `${booking.customerName} booked this visit. Check the details with them.` : 'Write down the vehicle and what it needs.'}</p>
      </header>

      <form className="form" onSubmit={handleSubmit}>
        <section className="card">
          <fieldset>
            <legend>Vehicle</legend>
            <div className="fields">
              <label>
                Registration number
                <input
                  required
                  maxLength={16}
                  autoCapitalize="characters"
                  placeholder="KL07AB1234"
                  value={form.regNumber}
                  onChange={set('regNumber')}
                  onBlur={(e) => lookup(e.target.value, Boolean(booking))}
                />
              </label>
              <label>
                Make
                <input required maxLength={60} placeholder="Maruti" value={form.make} onChange={set('make')} />
              </label>
              <label>
                Model
                <input required maxLength={60} placeholder="Swift" value={form.model} onChange={set('model')} />
              </label>
              <label>
                Year (optional)
                <input type="number" min="1950" max={new Date().getFullYear() + 1} value={form.year} onChange={set('year')} />
              </label>
              <label>
                Fuel (optional)
                <select value={form.fuelType} onChange={set('fuelType')}>
                  <option value="">Not sure</option>
                  {FUEL_TYPES.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Odometer in km (optional)
                <input type="number" min="0" max="9999999" value={form.odometer} onChange={set('odometer')} />
              </label>
            </div>
            {known && <p className="muted small">This vehicle has been here before, so its details are filled in. Check them.</p>}
          </fieldset>
        </section>

        <section className="card">
          <fieldset>
            <legend>Owner</legend>
            <div className="fields">
              <label>
                Name
                <input required maxLength={100} value={form.ownerName} onChange={set('ownerName')} />
              </label>
              <label>
                Mobile number
                <input required type="tel" maxLength={16} value={form.ownerMobile} onChange={set('ownerMobile')} />
              </label>
            </div>
            {!booking && (
              <p className="muted small">
                After saving you get a code for the owner. They enter it in their account to follow this job online.
              </p>
            )}
          </fieldset>
        </section>

        <section className="card">
          <fieldset>
            <legend>Work</legend>
            <div className="fields">
              <label className="wide">
                What is wrong, or what was asked for
                <textarea required rows={3} maxLength={1000} value={form.complaint} onChange={set('complaint')} />
              </label>
            </div>
            <p className="muted small spaced-top">Services</p>
            {!categories && !error && <p className="muted">Loading…</p>}
            {categories?.length === 0 && (
              <p className="muted">Your workshop has no services listed yet. You can still write the work above.</p>
            )}
            <div className="picker">
              {categories?.map((c) => (
                <label key={c.id} className="check">
                  <input type="checkbox" checked={serviceIds.includes(c.id)} onChange={(e) => toggleService(c.id, e.target.checked)} />
                  {c.name}
                </label>
              ))}
            </div>
            <div className="fields">
              <label>
                Mechanic (optional)
                <input maxLength={100} value={form.mechanic} onChange={set('mechanic')} />
              </label>
              <label>
                Expected ready by (optional)
                <input type="date" min={todayInIndia()} value={form.estimatedReady} onChange={set('estimatedReady')} />
              </label>
            </div>
          </fieldset>
        </section>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button type="submit" className="primary" disabled={busy}>
            {busy ? 'Saving…' : 'Open job card'}
          </button>
          <Link to={booking ? '/manager/bookings' : '/manager/job-cards'}>Cancel</Link>
        </div>
      </form>
    </>
  );
}
