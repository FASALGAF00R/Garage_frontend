import { NavLink, Outlet } from 'react-router-dom';
import { cn } from '@/user/lib/utils';

const links = [
  ['/customer', 'Overview'],
  ['/customer/book', 'Book a service'],
  ['/customer/bookings', 'Bookings'],
  ['/customer/jobs', 'My jobs'],
  ['/customer/vehicles', 'Vehicles'],
];

// The menu shared by every page of a logged-in customer.
export default function AccountLayout() {
  return (
    <>
      <nav aria-label="Account" className="border-b bg-background print:hidden">
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/customer'}
              className={({ isActive }) =>
                cn(
                  'border-b-2 px-3 py-3 text-sm font-medium whitespace-nowrap transition-colors',
                  isActive ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
      <Outlet />
    </>
  );
}
