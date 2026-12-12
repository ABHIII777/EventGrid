import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Mail, MapPin, ShieldCheck, User } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await api.bookings.myBookings();
        setBookings(data.bookings);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleCancel = async (bookingId) => {
    setCancellingId(bookingId);
    setError('');
    try {
      const res = await api.bookings.cancel(bookingId);
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId ? { ...b, status: res.booking.status } : b
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const cancelledBookings = bookings.filter((b) => b.status === 'cancelled');
  const totalTickets = confirmedBookings.reduce((sum, b) => sum + b.tickets, 0);

  const visibleBookings = bookings.filter((b) => {
    if (filter === 'confirmed') return b.status === 'confirmed';
    if (filter === 'cancelled') return b.status === 'cancelled';
    return true;
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
      {/* Header */}
      <section className="grid grid-cols-12 gap-8 border-b border-[#E5E7EB] pb-8">
        <div className="col-span-12 md:col-span-8">
          <p className="eyebrow mb-2">Account Profile</p>
          <h1 className="text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-black sm:text-[3.75rem]">
            {user?.name}
          </h1>
        </div>
        <div className="col-span-12 flex flex-col justify-end md:col-span-4">
          <p className="lead">
            Account details and complete reservation history across all EventGrid events.
          </p>
        </div>
      </section>

      <div className="mt-8 grid grid-cols-12 gap-8">
        {/* User Info Sidebar (4 columns) */}
        <aside className="col-span-12 space-y-6 lg:col-span-4">
          <div className="border border-[#E5E7EB] bg-[#F5F5F5] p-6">
            <p className="eyebrow mb-4">Identity</p>
            <dl className="divide-y divide-[#E5E7EB] text-sm">
              <div className="flex items-center justify-between py-3 first:pt-0">
                <dt className="flex items-center gap-2 text-[#4B5563]">
                  <User className="h-4 w-4 text-black" aria-hidden="true" />
                  Name
                </dt>
                <dd className="font-semibold text-black">{user?.name}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="flex items-center gap-2 text-[#4B5563]">
                  <Mail className="h-4 w-4 text-black" aria-hidden="true" />
                  Email
                </dt>
                <dd className="font-medium text-black">{user?.email}</dd>
              </div>
              <div className="flex items-center justify-between py-3 last:pb-0">
                <dt className="flex items-center gap-2 text-[#4B5563]">
                  <ShieldCheck className="h-4 w-4 text-black" aria-hidden="true" />
                  Role
                </dt>
                <dd>
                  <span
                    className={`border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] ${
                      user?.role === 'admin'
                        ? 'border-[#DC2626] bg-[#DC2626] text-white'
                        : 'border-black bg-white text-black'
                    }`}
                  >
                    {user?.role}
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="border border-[#E5E7EB] bg-white p-6">
            <p className="eyebrow mb-4">Booking Summary</p>
            <div className="grid grid-cols-3 gap-4 border-t border-[#E5E7EB] pt-4 text-center">
              <div>
                <p className="text-2xl font-bold tabular-nums text-black">
                  {confirmedBookings.length}
                </p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#4B5563]">
                  Confirmed
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold tabular-nums text-black">
                  {cancelledBookings.length}
                </p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#4B5563]">
                  Cancelled
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold tabular-nums text-[#DC2626]">
                  {totalTickets}
                </p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#4B5563]">
                  Tickets
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Booking History List (8 columns) */}
        <section className="col-span-12 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E7EB] pb-4">
            <h2 className="text-lg font-bold uppercase tracking-[0.06em] text-black">
              Booking History
            </h2>

            <div className="flex border border-black bg-white">
              {['all', 'confirmed', 'cancelled'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`swiss-focus px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.06em] transition ${
                    filter === tab
                      ? 'bg-black text-white'
                      : 'bg-white text-black hover:bg-[#F5F5F5]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 border border-[#DC2626] bg-white px-4 py-3 text-sm font-medium text-[#DC2626]"
            >
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-sm text-[#4B5563]">
              Loading booking history...
            </div>
          ) : visibleBookings.length === 0 ? (
            <div className="border border-[#E5E7EB] bg-[#F5F5F5] py-14 text-center">
              <p className="text-base font-semibold text-black">
                No {filter === 'all' ? '' : `${filter} `}bookings found.
              </p>
              <p className="mt-1 text-sm text-[#4B5563]">
                Browse upcoming events to reserve seats.
              </p>
              <Link
                to="/events"
                className="swiss-button mt-5 uppercase tracking-[0.06em]"
              >
                Browse Events
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] bg-white">
              {visibleBookings.map((booking) => {
                const eventStarted = new Date(booking.event.dateTime) <= new Date();
                const canCancel = booking.status === 'confirmed' && !eventStarted;

                return (
                  <article
                    key={booking.id}
                    className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] ${
                            booking.status === 'confirmed'
                              ? 'border-black bg-black text-white'
                              : 'border-[#E5E7EB] bg-[#F5F5F5] text-[#4B5563]'
                          }`}
                        >
                          {booking.status}
                        </span>
                        <span className="font-mono text-xs text-[#4B5563]">
                          {booking.event.eventCode}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-black">
                        {booking.event.name}
                      </h3>

                      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-[#4B5563]">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-black" aria-hidden="true" />
                          {booking.event.venue}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-black" aria-hidden="true" />
                          {new Date(booking.event.dateTime).toLocaleString()}
                        </span>
                      </div>

                      <p className="text-xs text-[#4B5563]">
                        Booked on {new Date(booking.bookedAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-5 border-t border-[#E5E7EB] pt-4 sm:border-t-0 sm:pt-0">
                      <div className="text-left sm:text-right">
                        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#4B5563]">
                          {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
                        </p>
                        <p className="text-xl font-bold tabular-nums text-black">
                          ${Number(booking.totalPrice).toFixed(2)}
                        </p>
                      </div>

                      {canCancel && (
                        <button
                          type="button"
                          disabled={cancellingId === booking.id}
                          onClick={() => handleCancel(booking.id)}
                          className="swiss-button swiss-button--danger px-3.5 py-2 text-xs uppercase tracking-[0.06em]"
                        >
                          {cancellingId === booking.id ? 'Cancelling...' : 'Cancel'}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
