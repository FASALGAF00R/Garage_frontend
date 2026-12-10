import { Link } from 'react-router-dom';

const upcoming = [
  ['Open job cards', 'Today’s vehicles and their progress'],
  ['Vehicles', 'Search by registration number'],
  ['Pending payments', 'Outstanding dues'],
];

export default function Dashboard() {
  return (
    <>
      <header className="banner">
        <h1>Dashboard</h1>
        <p>Welcome to your admin panel.</p>
      </header>
      <div className="cards-grid">
        <section className="card">
          <h2>Workshops</h2>
          <p className="muted">Add workshops and manager logins</p>
          <Link className="tag" to="/admin/workshops">
            Open
          </Link>
        </section>
        <section className="card">
          <h2>Users</h2>
          <p className="muted">Customer accounts</p>
          <Link className="tag" to="/admin/users">
            Open
          </Link>
        </section>
        {upcoming.map(([title, text]) => (
          <section className="card" key={title}>
            <h2>{title}</h2>
            <p className="muted">{text}</p>
            <span className="tag">Coming soon</span>
          </section>
        ))}
      </div>
    </>
  );
}
