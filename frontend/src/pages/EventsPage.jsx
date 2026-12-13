import { useEffect, useState } from 'react';
import { Calendar, MapPin, Search, X } from 'lucide-react';
import { api } from '../api/client';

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
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
      {/* Asymmetric 12-Column Swiss Header */}
      <section className="grid grid-cols-12 gap-8 border-b border-[#E5E7EB] pb-8">
        <div className="col-span-12 md:col-span-8">
          <p className="eyebrow mb-2">Schedule &amp; Reservations</p>
          <h1 className="text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-black sm:text-[3.75rem]">
            Upcoming Events
          </h1>
        </div>
        <div className="col-span-12 flex flex-col justify-end md:col-span-4">
          <p className="lead">
            Filter by venue, category, date range, or ticket price and reserve available seats.
          </p>
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.08em] text-black">
            {loading ? 'Loading...' : `${events.length} Event(s) Listed`}
          </p>
        </div>
      </section>

      {banner && (
        <div
          role="status"
          className="mt-6 flex items-center justify-between border border-black bg-[#F5F5F5] px-4 py-3 text-sm font-medium text-black"
        >
          <span>{banner}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setBanner('')}
            className="swiss-focus p-1 text-black hover:text-[#DC2626]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Search & Filter Strip */}
      <form
        onSubmit={handleSearch}
        className="mt-8 border border-[#E5E7EB] bg-[#F5F5F5] p-6"
      >
        <div className="mb-4 border-b border-[#E5E7EB] pb-3">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-black">
            Filter Directory
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-1 lg:col-span-4">
            <label
              htmlFor="filter-name"
              className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
            >
              Event Name
            </label>
            <input
              id="filter-name"
              type="text"
              placeholder="Event name..."
              value={filters.name}
              onChange={(e) => setFilters({ ...filters, name: e.target.value })}
              className="swiss-input"
            />
          </div>

          <div className="sm:col-span-1 lg:col-span-4">
            <label
              htmlFor="filter-venue"
              className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
            >
              Venue
            </label>
            <input
              id="filter-venue"
              type="text"
              placeholder="Venue..."
              value={filters.venue}
              onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
              className="swiss-input"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <label
              htmlFor="filter-category"
              className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
            >
              Category
            </label>
            <select
              id="filter-category"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="swiss-input"
            >
              <option value="">All Categories</option>
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
          </div>

          <div className="sm:col-span-1 lg:col-span-3">
            <label
              htmlFor="filter-min-price"
              className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
            >
              Min Price ($)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              placeholder="0"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              className="swiss-input"
            />
          </div>

          <div className="sm:col-span-1 lg:col-span-3">
            <label
              htmlFor="filter-max-price"
              className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
            >
              Max Price ($)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              placeholder="0"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              className="swiss-input"
            />
          </div>

          <div className="sm:col-span-1 lg:col-span-3">
            <label
              htmlFor="filter-start-date"
              className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
            >
              Start Date
            </label>
            <input
              id="filter-start-date"
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="swiss-input"
            />
          </div>

          <div className="sm:col-span-1 lg:col-span-3">
            <label
              htmlFor="filter-end-date"
              className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
            >
              End Date
            </label>
            <input
              id="filter-end-date"
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="swiss-input"
            />
          </div>

          <button
            type="submit"
            className="swiss-button uppercase tracking-[0.06em] sm:col-span-1 lg:col-span-9"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Search
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="swiss-button swiss-button--outline uppercase tracking-[0.06em] sm:col-span-1 lg:col-span-3"
          >
            Reset
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-6 border border-[#DC2626] bg-white px-4 py-3 text-sm font-medium text-[#DC2626]"
        >
          {error}
        </div>
      )}

      {/* Events 12-Column Grid */}
      {loading ? (
        <div className="py-16 text-center text-sm text-[#4B5563]">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="mt-8 border border-[#E5E7EB] bg-[#F5F5F5] py-16 text-center">
          <p className="text-base font-semibold text-black">
            No upcoming events match your criteria.
          </p>
          <p className="mt-1 text-sm text-[#4B5563]">
            Clear your filters or check back later.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((evt) => {
            const isPast = new Date(evt.dateTime) <= new Date();
            const isSoldOut = evt.seatsAvailable <= 0;
            const disabled = isPast || isSoldOut;

            return (
              <article
                key={evt.id}
                className="flex flex-col justify-between border border-[#E5E7EB] bg-white p-6"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                    <span className="eyebrow">{evt.category}</span>
                    <span className="font-mono text-xs text-[#4B5563]">
                      {evt.eventCode}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold leading-snug text-black">
                    {evt.name}
                  </h2>

                  <div className="mt-4 space-y-2 text-sm text-[#4B5563]">
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0 text-black" aria-hidden="true" />
                      <span>{evt.venue}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 shrink-0 text-black" aria-hidden="true" />
                      <span>{new Date(evt.dateTime).toLocaleString()}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-[#E5E7EB] pt-4">
                  <div className="mb-4 flex items-baseline justify-between">
                    <div>
                      <span className="text-2xl font-bold tabular-nums text-black">
                        ${Number(evt.ticketPrice).toFixed(2)}
                      </span>
                      <span className="text-xs text-[#4B5563]"> / ticket</span>
                    </div>
                    <span
                      className={`text-xs font-semibold uppercase tracking-[0.04em] ${
                        isSoldOut ? 'text-[#DC2626]' : 'text-black'
                      }`}
                    >
                      {isSoldOut ? 'Sold Out' : `${evt.seatsAvailable} seats left`}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => openBookingModal(evt)}
                    className="swiss-button w-full uppercase tracking-[0.06em]"
                  >
                    {isPast ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Booking Modal */}
      {selectedEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-md border border-black bg-white p-6">
            <div className="mb-5 flex items-start justify-between border-b border-[#E5E7EB] pb-4">
              <div>
                <p className="eyebrow mb-1">Reservation</p>
                <h3 id="booking-modal-title" className="text-xl font-bold text-black">
                  {selectedEvent.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close booking dialog"
                onClick={() => setSelectedEvent(null)}
                className="swiss-focus p-1 text-black hover:text-[#DC2626]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {bookingError && (
              <div
                role="alert"
                className="mb-4 border border-[#DC2626] bg-[#F5F5F5] px-3 py-2 text-sm font-medium text-[#DC2626]"
              >
                {bookingError}
              </div>
            )}

            <form onSubmit={handleConfirmBooking} className="space-y-5">
              <div>
                <label
                  htmlFor="ticket-count"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
                >
                  Number of Tickets (Max {selectedEvent.seatsAvailable})
                </label>
                <input
                  id="ticket-count"
                  type="number"
                  min={1}
                  max={selectedEvent.seatsAvailable}
                  required
                  value={ticketCount}
                  onChange={(e) => setTicketCount(e.target.value)}
                  className="swiss-input"
                />
              </div>

              <div className="flex items-center justify-between border border-[#E5E7EB] bg-[#F5F5F5] px-4 py-3 text-sm">
                <span className="font-medium text-[#4B5563]">Total Price</span>
                <span className="text-lg font-bold tabular-nums text-black">
                  ${(Number(selectedEvent.ticketPrice) * Number(ticketCount || 0)).toFixed(2)}
                </span>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="swiss-button swiss-button--outline flex-1 uppercase tracking-[0.06em]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="swiss-button flex-1 uppercase tracking-[0.06em]"
                >
                  {bookingLoading ? 'Booking...' : 'Confirm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
