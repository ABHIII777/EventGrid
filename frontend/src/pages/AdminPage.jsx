import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../api/client';

const EMPTY_FORM = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'conference',
  dateTime: '',
  ticketPrice: '',
  seatsAvailable: '',
};

function toDateTimeLocal(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

export default function AdminPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [seatInputs, setSeatInputs] = useState({});

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await api.events.search({ includePast: 'true' });
      setEvents(data.events);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const payload = {
        ...form,
        dateTime: new Date(form.dateTime).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        seatsAvailable: Number(form.seatsAvailable),
      };

      if (editingId) {
        await api.events.update(editingId, payload);
        setSuccess('Event updated successfully.');
      } else {
        await api.events.create(payload);
        setSuccess('Event created successfully.');
      }

      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadEvents();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (evt) => {
    setEditingId(evt.id);
    setError('');
    setSuccess('');
    setForm({
      eventCode: evt.eventCode,
      name: evt.name,
      venue: evt.venue,
      category: evt.category,
      dateTime: toDateTimeLocal(evt.dateTime),
      ticketPrice: String(evt.ticketPrice),
      seatsAvailable: String(evt.seatsAvailable),
    });
  };

  const handleDelete = async (id, name) => {
    setError('');
    setSuccess('');
    try {
      await api.events.remove(id);
      setSuccess(`Deleted event "${name}".`);
      setEvents((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddSeats = async (id) => {
    const seats = Number(seatInputs[id]);
    if (!Number.isInteger(seats) || seats < 1) {
      setError('Enter a valid whole number of seats (>= 1).');
      return;
    }
    setError('');
    setSuccess('');
    try {
      const res = await api.events.addSeats(id, seats);
      setEvents((prev) => prev.map((e) => (e.id === id ? res.event : e)));
      setSeatInputs((prev) => ({ ...prev, [id]: '' }));
      setSuccess(`Added ${seats} seat(s) to "${res.event.name}".`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
      <section className="grid grid-cols-12 gap-8 border-b border-[#E5E7EB] pb-8">
        <div className="col-span-12 md:col-span-8">
          <p className="eyebrow mb-2">Administration</p>
          <h1 className="text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-black sm:text-[3.75rem]">
            Event Control
          </h1>
        </div>
        <div className="col-span-12 flex flex-col justify-end md:col-span-4">
          <p className="lead">
            Create new events, edit schedules, delete listings, or allocate additional seats.
          </p>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-center justify-between border border-[#DC2626] bg-white px-4 py-3 text-sm font-medium text-[#DC2626]"
        >
          <span>{error}</span>
          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setError('')}
            className="swiss-focus p-1 text-[#DC2626]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mt-6 flex items-center justify-between border border-black bg-[#F5F5F5] px-4 py-3 text-sm font-medium text-black"
        >
          <span>{success}</span>
          <button
            type="button"
            aria-label="Dismiss status message"
            onClick={() => setSuccess('')}
            className="swiss-focus p-1 text-black hover:text-[#DC2626]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="mt-8 grid grid-cols-12 gap-8">
        {/* Create / Edit Event Form (4 columns) */}
        <form
          onSubmit={handleSubmit}
          className="col-span-12 h-fit border border-[#E5E7EB] bg-[#F5F5F5] p-6 lg:col-span-4"
        >
          <div className="mb-5 flex items-center justify-between border-b border-[#E5E7EB] pb-3">
            <h2 className="text-base font-bold uppercase tracking-[0.06em] text-black">
              {editingId ? 'Edit Event' : 'Create Event'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="swiss-focus text-xs font-semibold uppercase tracking-[0.06em] text-[#DC2626]"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="admin-code"
                className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
              >
                Event Code
              </label>
              <input
                id="admin-code"
                type="text"
                required
                placeholder="EG-CONF-01"
                value={form.eventCode}
                onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
                className="swiss-input"
              />
            </div>

            <div>
              <label
                htmlFor="admin-name"
                className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
              >
                Event Name
              </label>
              <input
                id="admin-name"
                type="text"
                required
                placeholder="Annual Tech Summit"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="swiss-input"
              />
            </div>

            <div>
              <label
                htmlFor="admin-venue"
                className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
              >
                Venue
              </label>
              <input
                id="admin-venue"
                type="text"
                required
                placeholder="Grand Convention Hall"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                className="swiss-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="admin-category"
                  className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
                >
                  Category
                </label>
                <select
                  id="admin-category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="swiss-input"
                >
                  <option value="concert">Concert</option>
                  <option value="conference">Conference</option>
                  <option value="sports">Sports</option>
                  <option value="theatre">Theatre</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="admin-price"
                  className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
                >
                  Price ($)
                </label>
                <input
                  id="admin-price"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={form.ticketPrice}
                  onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
                  className="swiss-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="admin-datetime"
                  className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
                >
                  Date &amp; Time
                </label>
                <input
                  id="admin-datetime"
                  type="datetime-local"
                  required
                  value={form.dateTime}
                  onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
                  className="swiss-input"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-seats"
                  className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-black"
                >
                  Seats
                </label>
                <input
                  id="admin-seats"
                  type="number"
                  min="0"
                  required
                  value={form.seatsAvailable}
                  onChange={(e) => setForm({ ...form, seatsAvailable: e.target.value })}
                  className="swiss-input"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="swiss-button w-full uppercase tracking-[0.06em]"
            >
              {saving ? 'Saving...' : editingId ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>

        {/* Events Inventory (8 columns) */}
        <div className="col-span-12 space-y-4 lg:col-span-8">
          {loading ? (
            <div className="py-12 text-center text-sm text-[#4B5563]">
              Loading events...
            </div>
          ) : events.length === 0 ? (
            <div className="border border-[#E5E7EB] bg-[#F5F5F5] py-12 text-center text-sm text-[#4B5563]">
              No events created yet. Use the form to add your first event.
            </div>
          ) : (
            <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] bg-white">
              {events.map((evt) => (
                <article key={evt.id} className="p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="eyebrow">{evt.category}</span>
                        <span className="font-mono text-xs text-[#4B5563]">
                          {evt.eventCode}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-lg font-bold text-black">{evt.name}</h3>
                      <p className="text-sm text-[#4B5563]">
                        {evt.venue} · {new Date(evt.dateTime).toLocaleString()}
                      </p>
                      <p className="mt-2 text-sm font-semibold tabular-nums text-black">
                        ${Number(evt.ticketPrice).toFixed(2)} · {evt.seatsAvailable} seats available
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(evt)}
                        className="swiss-button swiss-button--outline px-3 py-1.5 text-xs uppercase tracking-[0.06em]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(evt.id, evt.name)}
                        className="swiss-button swiss-button--danger px-3 py-1.5 text-xs uppercase tracking-[0.06em]"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E5E7EB] pt-4">
                    <input
                      type="number"
                      min="1"
                      aria-label={`Add seats for ${evt.name}`}
                      placeholder="Seats to add (e.g. 50)"
                      value={seatInputs[evt.id] || ''}
                      onChange={(e) =>
                        setSeatInputs((prev) => ({ ...prev, [evt.id]: e.target.value }))
                      }
                      className="swiss-input w-48"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSeats(evt.id)}
                      className="swiss-button px-4 py-2.5 text-xs uppercase tracking-[0.06em]"
                    >
                      Add Seats
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
