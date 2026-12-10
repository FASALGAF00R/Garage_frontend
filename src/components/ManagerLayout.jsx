import { useAuth } from '../auth/AuthContext.jsx';
import PanelLayout from './PanelLayout.jsx';
import WorkshopLogo from './WorkshopLogo.jsx';

const links = [
  ['/manager', 'Overview'],
  ['/manager/bookings', 'Bookings'],
  ['/manager/job-cards', 'Job Cards'],
  ['/manager/vehicles', 'Vehicles'],
  ['/manager/services', 'Service Categories'],
  ['/manager/workshop', 'My Workshop'],
];

export default function ManagerLayout() {
  const { user } = useAuth();
  const { name, logoUrl } = user.workshop;
  const brand = (
    <span className="name-cell">
      <WorkshopLogo url={logoUrl} name={name} />
      {name}
    </span>
  );
  return <PanelLayout brand={brand} tagline="Manager panel" links={links} />;
}
