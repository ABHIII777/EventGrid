import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(initialMode);

  useEffect(() => {
    const paramMode = searchParams.get('mode');
    if (paramMode === 'register' || paramMode === 'login') {
      setMode(paramMode);
      setError('');
    }
  }, [searchParams]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSearchParams({ mode: nextMode });
  };
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        await register(form);
      }
      navigate('/events');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email, password) => {
    setMode('login');
    setError('');
    setForm((prev) => ({ ...prev, email, password }));
  };

  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8">
        <div className="mb-8 border-b border-[#E5E7EB] pb-4">
          <p className="eyebrow">Account Access</p>
        </div>

        <div className="grid grid-cols-12 gap-8">
          {/* Editorial Intro Column */}
          <section className="col-span-12 flex flex-col justify-between border-b border-[#E5E7EB] pb-8 md:col-span-7 md:border-b-0 md:border-r md:pb-0 md:pr-8">
            <div>
              <p className="eyebrow mb-3">Ticketing &amp; Venue Access</p>
              <h1 className="text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-black sm:text-[3.75rem]">
                Structured Event Booking.
              </h1>
              <p className="lead mt-6 max-w-lg">
                Browse upcoming schedules, reserve seats in real time, and manage bookings or venue capacity from a single rational interface.
              </p>
            </div>

            <div className="mt-10 border-t border-[#E5E7EB] pt-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#4B5563]">
                Demo Accounts (after running db:seed)
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => fillDemo('alex@eventgrid.io', 'user123')}
                  className="swiss-button swiss-button--outline"
                >
                  Fill Demo User
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('admin@eventgrid.io', 'admin123')}
                  className="swiss-button swiss-button--outline border-[#DC2626] text-[#DC2626]"
                >
                  Fill Demo Admin
                </button>
              </div>
            </div>
          </section>

          {/* Auth Form Column */}
          <section className="col-span-12 md:col-span-5">
            <div className="border border-[#E5E7EB] bg-[#F5F5F5] p-6 sm:p-8">
              <div className="mb-6 grid grid-cols-2 border border-black bg-white">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`swiss-focus py-2.5 text-xs font-semibold uppercase tracking-[0.08em] transition ${
                    mode === 'login'
                      ? 'bg-black text-white'
                      : 'bg-white text-black hover:bg-[#F5F5F5]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className={`swiss-focus py-2.5 text-xs font-semibold uppercase tracking-[0.08em] transition ${
                    mode === 'register'
                      ? 'bg-black text-white'
                      : 'bg-white text-black hover:bg-[#F5F5F5]'
                  }`}
                >
                  Register
                </button>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 border border-[#DC2626] bg-white px-4 py-3 text-sm font-medium text-[#DC2626]"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
                    >
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Alex Rivera"
                      className="swiss-input"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
                  >
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="alex@eventgrid.io"
                    className="swiss-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
                  >
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Minimum 6 characters"
                    className="swiss-input"
                  />
                </div>

                {mode === 'register' && (
                  <div>
                    <label
                      htmlFor="auth-role"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
                    >
                      Account Role
                    </label>
                    <select
                      id="auth-role"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      className="swiss-input"
                    >
                      <option value="user">Attendee (Standard User)</option>
                      <option value="admin">Event Organizer (Admin)</option>
                    </select>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="swiss-button mt-2 w-full uppercase tracking-[0.06em]"
                >
                  {loading
                    ? 'Processing...'
                    : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account'}
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
