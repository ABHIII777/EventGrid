import { useEffect, useState } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { api } from '../api/client';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = async () => {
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

  useEffect(() => {
    loadBookings();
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

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
      <section className="grid grid-cols-12 gap-8 border-b border-[#E5E7EB] pb-8">
        <div className="col-span-12 md:col-span-8">
          <p className="eyebrow mb-2">Account Ledger</p>
          <h1 className="text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-black sm:text-[3.75rem]">
            My Bookings
          </h1>
        </div>
        <div className="col-span-12 flex flex-col justify-end md:col-span-4">
          <p className="lead">
            Review confirmed and cancelled reservations. Cancel upcoming tickets before the event begins.
          </p>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="mt-6 border border-[#DC2626] bg-white px-4 py-3 text-sm font-medium text-[#DC2626]"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-sm text-[#4B5563]">
          Loading your bookings...
        </div>
      ) : bookings.length === 0 ? (
        <div className="mt-8 border border-[#E5E7EB] bg-[#F5F5F5] py-16 text-center">
          <p className="text-base font-semibold text-black">You have no bookings yet.</p>
          <p className="mt-1 text-sm text-[#4B5563]">
            Explore upcoming events and reserve your first seat.
          </p>
        </div>
      ) : (
        <div className="mt-8 divide-y divide-[#E5E7EB] border border-[#E5E7EB] bg-white">
          {bookings.map((booking) => {
            const eventStarted = new Date(booking.event.dateTime) <= new Date();
            const canCancel = booking.status === 'confirmed' && !eventStarted;

            return (
              <article
                key={booking.id}
                className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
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

                  <h2 className="text-xl font-bold text-black">
                    {booking.event.name}
                  </h2>

                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-[#4B5563]">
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

                <div className="flex items-center justify-between gap-6 border-t border-[#E5E7EB] pt-4 sm:border-t-0 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#4B5563]">
                      {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
                    </p>
                    <p className="text-2xl font-bold tabular-nums text-black">
                      ${Number(booking.totalPrice).toFixed(2)}
                    </p>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                      className="swiss-button swiss-button--danger uppercase tracking-[0.06em]"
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
    </main>
  );
}
