import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

// Sidebar and page area shared by the admin and manager panels.
export default function PanelLayout({ brand, tagline, links }) {
  const { user, logout } = useAuth();
  const [error, setError] = useState('');

  const handleLogout = async () => {
    setError('');
    try {
      await logout();
    } catch (err) {
      setError(`Logout failed. ${err.message}`);
    }
  };

  return (
    <div className="panel">
      <aside className="sidebar">
        <div className="brand">
          {brand}
          <small>{tagline}</small>
        </div>
        <nav>
          {links.map(([to, label]) => (
            // "end" stops the home link staying highlighted on other pages.
            <NavLink key={to} to={to} end={to === links[0][0]}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="account">
          <span title={user.email}>{user.email}</span>
          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </aside>
      <main className="content">
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <Outlet />
      </main>
    </div>
  );
}
