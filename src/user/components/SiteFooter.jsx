import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';
import { brand } from '../content.js';
import Brand from './Brand.jsx';
import { sections } from './SiteHeader.jsx';
import { Separator } from './ui/separator.jsx';

function Column({ title, links }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-white">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {links.map(([to, label]) => (
          <li key={to}>
            <Link to={to} className="hover:text-white hover:underline">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SiteFooter() {
  const { user } = useAuth();
  const account = user
    ? [['/customer', 'My account']]
    : [
        ['/customer/login', 'Log in'],
        ['/customer/register', 'Create account'],
      ];

  return (
    <footer className="bg-brand text-white/80">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Brand className="text-white" />
            <p className="mt-3 max-w-xs text-sm">
              A customer portal for vehicle owners, to keep service records in one place.
            </p>
          </div>
          <Column title="Explore" links={sections} />
          <Column title="Your account" links={account} />
          <Column title="For workshops" links={[['/manager/login', 'Manager login']]} />
        </div>
        <Separator className="my-8 bg-white/15" />
        <p className="text-sm">
          © {new Date().getFullYear()} {brand}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
