import { Link, useLocation } from 'react-router-dom';
import { Calendar, LogOut, ShieldCheck, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  if (!user) return null;

  const navLinkClass = (path) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
      pathname === path
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Ticket className="h-5 w-5" />
            </span>
            <span>EventGrid</span>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            <Link to="/" className={navLinkClass('/')}>
              <Calendar className="h-4 w-4" />
              Events
            </Link>
            <Link to="/bookings" className={navLinkClass('/bookings')}>
              <Ticket className="h-4 w-4" />
              My Bookings
            </Link>
            {user.role === 'admin' && (
              <Link to="/admin" className={navLinkClass('/admin')}>
                <ShieldCheck className="h-4 w-4" />
                Admin
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 text-right sm:flex">
            <span className="text-sm font-medium text-slate-700">{user.name}</span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                user.role === 'admin'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {user.role}
            </span>
          </div>

          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <nav className="flex items-center justify-around border-t border-slate-100 px-2 py-1.5 sm:hidden">
        <Link to="/" className={navLinkClass('/')}>
          Events
        </Link>
        <Link to="/bookings" className={navLinkClass('/bookings')}>
          My Bookings
        </Link>
        {user.role === 'admin' && (
          <Link to="/admin" className={navLinkClass('/admin')}>
            Admin
          </Link>
        )}
      </nav>
    </header>
  );
}
