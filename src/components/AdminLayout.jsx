import PanelLayout from './PanelLayout.jsx';

const links = [
  ['/admin', 'Dashboard'],
  ['/admin/workshops', 'Workshops'],
  ['/admin/categories', 'Service Categories'],
  ['/admin/users', 'Users'],
  ['/admin/profile', 'Profile'],
];

export default function AdminLayout() {
  return <PanelLayout brand="Garage Admin" tagline="Admin panel" links={links} />;
}
