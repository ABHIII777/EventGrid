const API_BASE = '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('eventgrid_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }

  return data;
}

export const api = {
  auth: {
    register: (payload) =>
      request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
    login: (payload) =>
      request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  },
  events: {
    list: () => request('/events'),
    search: (params) => {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && String(v).trim() !== '') {
          qs.set(k, v);
        }
      });
      const query = qs.toString();
      return request(query ? `/events/search?${query}` : '/events');
    },
    create: (payload) =>
      request('/events', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id, payload) =>
      request(`/events/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    remove: (id) => request(`/events/${id}`, { method: 'DELETE' }),
    book: (id, tickets) =>
      request(`/events/${id}/book`, {
        method: 'POST',
        body: JSON.stringify({ tickets }),
      }),
    addSeats: (id, seats) =>
      request(`/events/${id}/add-seats`, {
        method: 'POST',
        body: JSON.stringify({ seats }),
      }),
  },
  bookings: {
    myBookings: () => request('/bookings/me'),
    cancel: (id) => request(`/bookings/${id}/cancel`, { method: 'POST' }),
  },
};
