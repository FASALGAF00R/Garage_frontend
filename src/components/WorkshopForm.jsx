import { useEffect, useState } from 'react';
import { adminApi } from '../api.js';
import CategoryPicker from './CategoryPicker.jsx';
import PasswordInput from './PasswordInput.jsx';
import WorkshopLogo from './WorkshopLogo.jsx';

const empty = {
  name: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  gstin: '',
  description: '',
  openingTime: '',
  closingTime: '',
  logoUrl: '',
  isActive: true,
  serviceCategoryIds: [],
  manager: { name: '', email: '', password: '' },
};

// [field, label, input attributes]
const workshopFields = [
  ['name', 'Workshop name', { required: true, maxLength: 100 }],
  ['phone', 'Phone number', { required: true, type: 'tel', maxLength: 20 }],
  ['address', 'Address', { required: true, maxLength: 300 }],
  ['city', 'City', { required: true, maxLength: 100 }],
  ['state', 'State', { maxLength: 100 }],
  ['pincode', 'PIN code', { inputMode: 'numeric', pattern: '\\d{6}', maxLength: 6, title: '6 digits' }],
  ['gstin', 'GSTIN (optional)', { maxLength: 15 }],
];

const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const LOGO_MAX_BYTES = 2 * 1024 * 1024;

// Used by the "add" popup (no id) and the "edit" page (with id).
export default function WorkshopForm({ id, onSaved, onCancel }) {
  const [form, setForm] = useState(id ? null : empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [removeLogo, setRemoveLogo] = useState(false);

  // Temporary address for showing the chosen file before it is uploaded.
  useEffect(() => {
    if (!logoFile) return setPreview('');
    const url = URL.createObjectURL(logoFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [logoFile]);

  const chooseLogo = (event) => {
    const file = event.target.files[0] ?? null;
    setError('');
    if (file && (!LOGO_TYPES.includes(file.type) || file.size > LOGO_MAX_BYTES)) {
      event.target.value = '';
      setLogoFile(null);
      return setError('Choose a PNG, JPG or WebP image up to 2 MB.');
    }
    setLogoFile(file);
    if (file) setRemoveLogo(false);
  };

  useEffect(() => {
    if (!id) return;
    adminApi
      .authRequest(`/workshops/${id}`)
      .then(({ workshop }) =>
        setForm({
          ...workshop,
          serviceCategoryIds: workshop.serviceCategories.map((c) => c.id),
          manager: { ...workshop.manager, password: '' },
        }),
      )
      .catch((err) => setError(err.message));
  }, [id]);

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setManager = (key, value) =>
    setForm((f) => ({ ...f, manager: { ...f.manager, [key]: value } }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    let workshop;
    try {
      ({ workshop } = await adminApi.authRequest(id ? `/workshops/${id}` : '/workshops', {
        method: id ? 'PUT' : 'POST',
        body: form,
      }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
      return;
    }

    // The details are saved by now, so a logo problem is only a warning.
    // (Keeping the form open would let "Create" add the workshop twice.)
    let warning = '';
    try {
      const path = `/workshops/${workshop.id}/logo`;
      if (logoFile) await adminApi.authRequest(path, { method: 'PUT', body: logoFile });
      else if (removeLogo) await adminApi.authRequest(path, { method: 'DELETE' });
    } catch (err) {
      warning = `The details were saved, but the logo was not. ${err.message}`;
    }
    onSaved(warning);
  };

  if (!form) {
    return error ? (
      <p className="error" role="alert">
        {error}
      </p>
    ) : (
      <p className="muted">Loading workshop…</p>
    );
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <fieldset className="card">
        <legend>Workshop details</legend>
        <div className="fields">
          {workshopFields.map(([key, label, attributes]) => (
            <label key={key} className={key === 'address' ? 'wide' : undefined}>
              {label}
              <input
                {...attributes}
                value={form[key]}
                onChange={(e) => setField(key, e.target.value)}
              />
            </label>
          ))}
          <label>
            Opening time
            <input
              type="time"
              required={Boolean(form.closingTime)}
              value={form.openingTime}
              onChange={(e) => setField('openingTime', e.target.value)}
            />
          </label>
          <label>
            Closing time
            <input
              type="time"
              required={Boolean(form.openingTime)}
              value={form.closingTime}
              onChange={(e) => setField('closingTime', e.target.value)}
            />
          </label>
          <label className="wide">
            Description (optional)
            <textarea
              rows={3}
              maxLength={500}
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
            />
          </label>
        </div>

        <div className="logo-field">
          <WorkshopLogo url={preview || (removeLogo ? '' : form.logoUrl)} name={form.name} />
          <div>
            <label htmlFor="logo">Workshop logo (optional)</label>
            <input id="logo" type="file" accept={LOGO_TYPES.join(',')} onChange={chooseLogo} />
            <p className="muted small">PNG, JPG or WebP, up to 2 MB.</p>
            {form.logoUrl && !logoFile && (
              <label className="check">
                <input
                  type="checkbox"
                  checked={removeLogo}
                  onChange={(e) => setRemoveLogo(e.target.checked)}
                />
                Remove current logo
              </label>
            )}
          </div>
        </div>
      </fieldset>

      <fieldset className="card">
        <legend>Services offered</legend>
        <CategoryPicker
          selected={form.serviceCategoryIds}
          onChange={(ids) => setField('serviceCategoryIds', ids)}
        />
      </fieldset>

      <fieldset className="card">
        <legend>Manager login</legend>
        <div className="fields">
          <label>
            Manager name
            <input
              required
              maxLength={100}
              value={form.manager.name}
              onChange={(e) => setManager('name', e.target.value)}
            />
          </label>
          <label>
            Login email
            <input
              type="email"
              required
              autoComplete="off"
              value={form.manager.email}
              onChange={(e) => setManager('email', e.target.value)}
            />
          </label>
          <label>
            {id ? 'New password (leave empty to keep)' : 'Password (6 characters or more)'}
            <PasswordInput
              autoComplete="new-password"
              required={!id}
              minLength={6}
              maxLength={128}
              value={form.manager.password}
              onChange={(e) => setManager('password', e.target.value)}
            />
          </label>
        </div>
        {id && (
          <label className="check">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setField('isActive', e.target.checked)}
            />
            Workshop is active (the manager can log in)
          </label>
        )}
      </fieldset>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="actions">
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Saving…' : id ? 'Save changes' : 'Create workshop'}
        </button>
        <button type="button" className="link-button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
