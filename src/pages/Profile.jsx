import { useEffect, useState } from 'react';
import { adminApi } from '../api.js';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .authRequest('/profile')
      .then((data) => setProfile(data.admin))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <header className="banner">
        <h1>Admin Profile</h1>
        <p>Your account details.</p>
      </header>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {!profile && !error && <p className="muted">Loading profile…</p>}

      {profile && (
        <section className="card profile">
          <div className="avatar" aria-hidden="true">
            {profile.email[0].toUpperCase()}
          </div>
          <dl>
            <dt>Email</dt>
            <dd>{profile.email}</dd>
            <dt>Role</dt>
            <dd>Workshop admin</dd>
            <dt>Signed in</dt>
            <dd>
              {new Date(profile.signedInAt).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </dd>
          </dl>
        </section>
      )}
    </>
  );
}
