import { useEffect, useState } from 'react';
import { Calendar, MapPin, Search, SlidersHorizontal, Ticket, X } from 'lucide-react';
import { api } from '../api/client';

const CATEGORY_COLORS = {
  concert: 'bg-purple-100 text-purple-800',
  conference: 'bg-sky-100 text-sky-800',
  sports: 'bg-emerald-100 text-emerald-800',
  theatre: 'bg-rose-100 text-rose-800',
};

const INITIAL_FILTERS = {
  name: '',
  venue: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  startDate: '',
  endDate: '',
};

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [ticketCount, setTicketCount] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');

  const fetchEvents = async (activeFilters = filters) => {
    setLoading(true);
    setError('');
    try {
      const hasFilters = Object.values(activeFilters).some((v) => String(v).trim() !== '');
      const data = hasFilters
        ? await api.events.search(activeFilters)
        : await api.events.list();
      setEvents(data.events);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents(INITIAL_FILTERS);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEvents(filters);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    fetchEvents(INITIAL_FILTERS);
  };

  const openBookingModal = (evt) => {
    setSelectedEvent(evt);
    setTicketCount(1);
    setBookingError('');
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!selectedEvent) return;
    setBookingLoading(true);
    setBookingError('');
    try {
      const res = await api.events.book(selectedEvent.id, Number(ticketCount));
      setEvents((prev) =>
        prev.map((ev) => (ev.id === selectedEvent.id ? res.event : ev))
      );
      setBanner(
        `Booked ${ticketCount} ticket(s) for "${selectedEvent.name}" ($${Number(
          res.booking.totalPrice
        ).toFixed(2)}).`
      );
      setSelectedEvent(null);
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <div className="mb-8 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white shadow-lg sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Upcoming Events
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-indigo-100 sm:text-base">
          Browse live concerts, conferences, sports matches, and theatre shows. Filter by venue, category, date, or budget and reserve your seats in seconds.
        </p>
      </div>

      {banner && (
        <div className="mb-6 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>{banner}</span>
          <button onClick={() => setBanner('')} className="text-emerald-700 hover:text-emerald-900">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <form
        onSubmit={handleSearch}
        className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
          Search & Filter Events
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            placeholder="Event name..."
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
          />
          <input
            type="text"
            placeholder="Venue..."
            value={filters.venue}
            onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
          />
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-600"
          >
            <option value="">All Categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="0"
              placeholder="Min $"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
            />
            <input
              type="number"
              min="0"
              placeholder="Max $"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-2 grid grid-cols-2 gap-2">
            <input
              type="date"
              aria-label="Start date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
            />
            <input
              type="date"
              aria-label="End date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
            />
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              <Search className="h-4 w-4" />
              Search
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <p className="text-base font-medium text-slate-700">No upcoming events match your criteria.</p>
          <p className="mt-1 text-sm text-slate-500">Try clearing filters or check back later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((evt) => {
            const isPast = new Date(evt.dateTime) <= new Date();
            const isSoldOut = evt.seatsAvailable <= 0;
            const disabled = isPast || isSoldOut;
            const badgeClass =
              CATEGORY_COLORS[evt.category?.toLowerCase()] ||
              'bg-slate-100 text-slate-700';

            return (
              <div
                key={evt.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeClass}`}
                    >
                      {evt.category}
                    </span>
                    <span className="font-mono text-xs text-slate-400">{evt.eventCode}</span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900">{evt.name}</h2>

                  <div className="mt-3 space-y-1.5 text-sm text-slate-600">
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                      <span>{evt.venue}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                      <span>{new Date(evt.dateTime).toLocaleString()}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4">
                  <div className="mb-4 flex items-baseline justify-between">
                    <div>
                      <span className="text-2xl font-bold text-slate-900">
                        ${Number(evt.ticketPrice).toFixed(2)}
                      </span>
                      <span className="text-xs text-slate-500"> / ticket</span>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        isSoldOut ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {isSoldOut ? 'Sold Out' : `${evt.seatsAvailable} seats left`}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => openBookingModal(evt)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                  >
                    <Ticket className="h-4 w-4" />
                    {isPast ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Booking Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Book Tickets</h3>
                <p className="text-sm text-slate-500">{selectedEvent.name}</p>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {bookingError && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {bookingError}
              </div>
            )}

            <form onSubmit={handleConfirmBooking} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Number of Tickets (Max {selectedEvent.seatsAvailable})
                </label>
                <input
                  type="number"
                  min={1}
                  max={selectedEvent.seatsAvailable}
                  required
                  value={ticketCount}
                  onChange={(e) => setTicketCount(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm">
                <span className="text-slate-600">Total Price</span>
                <span className="text-lg font-bold text-slate-900">
                  ${(Number(selectedEvent.ticketPrice) * Number(ticketCount || 0)).toFixed(2)}
                </span>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {bookingLoading ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
