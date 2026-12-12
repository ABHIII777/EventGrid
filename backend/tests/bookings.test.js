import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { pool } from '../src/db/index.js';
import { resetDatabase } from './helpers/db.js';

async function registerAndGetToken(role = 'user', email = `${role}@example.com`) {
  const res = await request(app).post('/api/auth/register').send({
    name: role === 'admin' ? 'Admin' : 'Booker',
    email,
    password: 'password123',
    role,
  });
  return res.body.token;
}

const futureDate = (daysAhead = 10) =>
  new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

const pastDate = (daysAgo = 2) =>
  new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

describe('Bookings & Seat Management API', () => {
  let adminToken;
  let userToken;
  let otherUserToken;
  let upcomingEvent;
  let pastEvent;

  beforeEach(async () => {
    await resetDatabase();
    adminToken = await registerAndGetToken('admin', 'admin@eventgrid.com');
    userToken = await registerAndGetToken('user', 'user1@eventgrid.com');
    otherUserToken = await registerAndGetToken('user', 'user2@eventgrid.com');

    const upRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'EVT-BOOK-01',
        name: 'Jazz Night',
        venue: 'Blue Note',
        category: 'concert',
        dateTime: futureDate(7),
        ticketPrice: 45.5,
        seatsAvailable: 10,
      });
    upcomingEvent = upRes.body.event;

    const pastRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'EVT-PAST-01',
        name: 'Yesterday Expo',
        venue: 'Old Expo Hall',
        category: 'conference',
        dateTime: pastDate(1),
        ticketPrice: 30,
        seatsAvailable: 20,
      });
    pastEvent = pastRes.body.event;
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets, calculates totalPrice, and decrements seatsAvailable', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.booking).toMatchObject({
        eventId: upcomingEvent.id,
        tickets: 3,
        status: 'confirmed',
      });
      expect(Number(res.body.booking.totalPrice)).toBe(136.5);
      expect(res.body.event.seatsAvailable).toBe(7);
    });

    it('rejects invalid ticket counts (0, negative, decimal, > available) without changing seats', async () => {
      for (const badTickets of [0, -2, 1.5, 'abc', 11]) {
        const res = await request(app)
          .post(`/api/events/${upcomingEvent.id}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: badTickets });

        expect(res.status).toBe(400);
        expect(res.body.error).toBeTruthy();
      }

      const listRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);
      const evt = listRes.body.events.find((e) => e.id === upcomingEvent.id);
      expect(evt.seatsAvailable).toBe(10);
    });

    it('rejects booking a past event with 400', async () => {
      const res = await request(app)
        .post(`/api/events/${pastEvent.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/past|started/i);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows admin to add seats to an event', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent.id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(res.status).toBe(200);
      expect(res.body.event.seatsAvailable).toBe(60);
    });

    it('forbids non-admin users from adding seats', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent.id}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 25 });

      expect(res.status).toBe(403);
    });

    it('rejects invalid seat counts', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent.id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 0 });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('returns only the logged-in user bookings with event details', async () => {
      await request(app)
        .post(`/api/events/${upcomingEvent.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${upcomingEvent.id}/book`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send({ tickets: 1 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.bookings).toHaveLength(1);
      expect(res.body.bookings[0]).toMatchObject({
        tickets: 2,
        status: 'confirmed',
        event: {
          id: upcomingEvent.id,
          eventCode: 'EVT-BOOK-01',
          name: 'Jazz Night',
        },
      });
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('cancels a booking, restores seats, and prevents double cancellation', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEvent.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 4 });

      const bookingId = bookRes.body.booking.id;

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.booking.status).toBe('cancelled');
      expect(cancelRes.body.event.seatsAvailable).toBe(10);

      const secondCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(secondCancel.status).toBe(400);
      expect(secondCancel.body.error).toMatch(/already cancelled/i);
    });

    it('forbids another user from cancelling someone else booking', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEvent.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      const res = await request(app)
        .post(`/api/bookings/${bookRes.body.booking.id}/cancel`)
        .set('Authorization', `Bearer ${otherUserToken}`);

      expect(res.status).toBe(403);
    });
  });
});
