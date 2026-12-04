import { Menu, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';
import Brand from './Brand.jsx';
import { Button } from './ui/button.jsx';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet.jsx';

export const sections = [
  ['/#features', 'Features'],
  ['/#how-it-works', 'How it works'],
  ['/#faq', 'FAQ'],
];

// "Log in / Sign up" for visitors, "My account" once logged in.
function AccountButtons({ onNavigate, className }) {
  const { user, loading } = useAuth();
  if (loading) return null;

  return (
    <div className={className}>
      {user ? (
        <Button asChild>
          <Link to="/customer" onClick={onNavigate}>
            <UserRound aria-hidden="true" />
            My account
          </Link>
        </Button>
      ) : (
        <>
          <Button asChild variant="ghost">
            <Link to="/customer/login" onClick={onNavigate}>
              Log in
            </Link>
          </Button>
          <Button asChild>
            <Link to="/customer/register" onClick={onNavigate}>
              Sign up
            </Link>
          </Button>
        </>
      )}
    </div>
  );
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Brand />

        <nav aria-label="Main" className="hidden gap-8 text-sm font-medium text-muted-foreground md:flex">
          {sections.map(([to, label]) => (
            <Link key={to} to={to} className="hover:text-primary">
              {label}
            </Link>
          ))}
        </nav>

        <AccountButtons className="hidden gap-2 md:flex" />

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="md:hidden" aria-label="Open menu">
              <Menu aria-hidden="true" />
            </Button>
          </SheetTrigger>
          {/* The menu is drawn outside the page, so it needs "user-side" again. */}
          <SheetContent className="user-side">
            <SheetHeader>
              <SheetTitle>Menu</SheetTitle>
              <SheetDescription className="sr-only">Site links and account</SheetDescription>
            </SheetHeader>
            <nav aria-label="Mobile" className="flex flex-col px-4 font-medium">
              {sections.map(([to, label]) => (
                <Link key={to} to={to} onClick={close} className="border-b py-3 hover:text-primary">
                  {label}
                </Link>
              ))}
            </nav>
            <AccountButtons onNavigate={close} className="flex flex-col gap-2 px-4" />
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
