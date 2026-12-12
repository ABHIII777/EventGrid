import { Link, useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  const navLinkClass = (path) =>
    `swiss-focus border-b-2 px-1 py-2 text-xs font-semibold uppercase tracking-[0.08em] transition ${
      pathname === path
        ? 'border-[#DC2626] text-black'
        : 'border-transparent text-[#4B5563] hover:text-black'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="swiss-focus flex items-center gap-2.5 text-lg font-bold tracking-tight text-black"
          >
            <span className="inline-block h-3 w-3 bg-[#DC2626]" aria-hidden="true" />
            <span>EVENTGRID</span>
          </Link>

          {user && (
            <nav aria-label="Primary" className="hidden items-center gap-6 sm:flex">
              <Link to="/events" className={navLinkClass('/events')}>
                Events
              </Link>
              <Link to="/bookings" className={navLinkClass('/bookings')}>
                My Bookings
              </Link>
              <Link to="/profile" className={navLinkClass('/profile')}>
                Profile
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className={navLinkClass('/admin')}>
                  Admin
                </Link>
              )}
            </nav>
          )}
        </div>

        {user ? (
          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2.5 sm:flex">
              <span className="text-sm font-medium text-black">{user.name}</span>
              <span
                className={`border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] ${
                  user.role === 'admin'
                    ? 'border-[#DC2626] bg-[#DC2626] text-white'
                    : 'border-[#E5E7EB] bg-[#F5F5F5] text-black'
                }`}
              >
                {user.role}
              </span>
            </div>

            <button
              type="button"
              onClick={logout}
              className="swiss-button swiss-button--outline px-3.5 py-2 text-xs uppercase tracking-[0.06em]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              to="/auth?mode=login"
              className="swiss-button swiss-button--outline px-4 py-2 text-xs uppercase tracking-[0.06em]"
            >
              Log In
            </Link>
            <Link
              to="/auth?mode=register"
              className="swiss-button px-4 py-2 text-xs uppercase tracking-[0.06em]"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>

      {/* Mobile Navigation (Authenticated) */}
      {user && (
        <nav
          aria-label="Mobile"
          className="flex items-center justify-around border-t border-[#E5E7EB] bg-[#F5F5F5] px-4 py-2 sm:hidden"
        >
          <Link to="/events" className={navLinkClass('/events')}>
            Events
          </Link>
          <Link to="/bookings" className={navLinkClass('/bookings')}>
            My Bookings
          </Link>
          <Link to="/profile" className={navLinkClass('/profile')}>
            Profile
          </Link>
          {user.role === 'admin' && (
            <Link to="/admin" className={navLinkClass('/admin')}>
              Admin
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
