import { useAuth } from '../auth/AuthContext.jsx';
import PanelLayout from './PanelLayout.jsx';
import WorkshopLogo from './WorkshopLogo.jsx';

const links = [
  ['/manager', 'My Workshop'],
  ['/manager/services', 'Service Categories'],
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
