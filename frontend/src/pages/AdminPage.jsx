import { useEffect, useState } from 'react';
import { Edit3, Plus, PlusCircle, Trash2, X } from 'lucide-react';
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Admin Event Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Create new events, update details, remove events, or expand seat capacity.
        </p>
      </div>

      {error && (
        <div className="mb-6 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{error}</span>
          <button onClick={() => setError('')}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="mb-6 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>{success}</span>
          <button onClick={() => setSuccess('')}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Create / Edit Event Form */}
        <form
          onSubmit={handleSubmit}
          className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              {editingId ? 'Edit Event' : 'Create New Event'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Event Code
              </label>
              <input
                type="text"
                required
                placeholder="EG-CONF-01"
                value={form.eventCode}
                onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Event Name
              </label>
              <input
                type="text"
                required
                placeholder="Annual Tech Summit"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Venue
              </label>
              <input
                type="text"
                required
                placeholder="Grand Convention Hall"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-600"
                >
                  <option value="concert">Concert</option>
                  <option value="conference">Conference</option>
                  <option value="sports">Sports</option>
                  <option value="theatre">Theatre</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Price ($)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={form.ticketPrice}
                  onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Date & Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={form.dateTime}
                  onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Seats Available
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.seatsAvailable}
                  onChange={(e) => setForm({ ...form, seatsAvailable: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              <PlusCircle className="h-4 w-4" />
              {saving ? 'Saving...' : editingId ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>

        {/* Events List */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500">Loading events...</div>
          ) : events.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
              No events created yet. Use the form to add your first event.
            </div>
          ) : (
            events.map((evt) => (
              <div
                key={evt.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-indigo-600">
                        {evt.eventCode}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs capitalize text-slate-600">
                        {evt.category}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-bold text-slate-900">{evt.name}</h3>
                    <p className="text-sm text-slate-600">
                      {evt.venue} · {new Date(evt.dateTime).toLocaleString()}
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-800">
                      ${Number(evt.ticketPrice).toFixed(2)} ·{' '}
                      <span className="text-emerald-700">{evt.seatsAvailable} seats available</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(evt)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(evt.id, evt.name)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>

                {/* Inline Add Seats */}
                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                  <input
                    type="number"
                    min="1"
                    placeholder="Add seats (e.g. 50)"
                    value={seatInputs[evt.id] || ''}
                    onChange={(e) =>
                      setSeatInputs((prev) => ({ ...prev, [evt.id]: e.target.value }))
                    }
                    className="w-44 rounded-lg border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-indigo-600"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSeats(evt.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Seats
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
