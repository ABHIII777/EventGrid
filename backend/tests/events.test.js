import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { pool } from '../src/db/index.js';
import { resetDatabase } from './helpers/db.js';

async function createUserAndToken(role = 'user', email = `${role}@example.com`) {
  const res = await request(app).post('/api/auth/register').send({
    name: role === 'admin' ? 'Admin User' : 'Regular User',
    email,
    password: 'password123',
    role,
  });
  return res.body.token;
}

const futureDate = (daysAhead = 10) =>
  new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

const pastDate = (daysAgo = 5) =>
  new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

describe('Events API (/api/events)', () => {
  let adminToken;
  let userToken;

  beforeEach(async () => {
    await resetDatabase();
    adminToken = await createUserAndToken('admin', 'admin@eventgrid.com');
    userToken = await createUserAndToken('user', 'user@eventgrid.com');
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('POST /api/events', () => {
    it('allows admin to create an event', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-CONF-01',
          name: 'Tech Summit 2027',
          venue: 'Convention Center',
          category: 'conference',
          dateTime: futureDate(15),
          ticketPrice: 149.99,
          seatsAvailable: 200,
        });

      expect(res.status).toBe(201);
      expect(res.body.event).toMatchObject({
        eventCode: 'EVT-CONF-01',
        name: 'Tech Summit 2027',
        venue: 'Convention Center',
        category: 'conference',
        seatsAvailable: 200,
      });
      expect(Number(res.body.event.ticketPrice)).toBe(149.99);
    });

    it('forbids non-admin users from creating an event with 403', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          eventCode: 'EVT-USER-01',
          name: 'Unauthorized Event',
          venue: 'Hall A',
          category: 'concert',
          dateTime: futureDate(5),
          ticketPrice: 50,
          seatsAvailable: 100,
        });

      expect(res.status).toBe(403);
    });

    it('rejects duplicate eventCode with 409', async () => {
      const payload = {
        eventCode: 'EVT-DUP-01',
        name: 'First Event',
        venue: 'Arena',
        category: 'concert',
        dateTime: futureDate(10),
        ticketPrice: 75,
        seatsAvailable: 100,
      };

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...payload, name: 'Second Event' });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/event code/i);
    });
  });

  describe('GET /api/events', () => {
    it('requires authentication', async () => {
      const res = await request(app).get('/api/events');
      expect(res.status).toBe(401);
    });

    it('returns only upcoming events ordered by dateTime ascending', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-PAST',
          name: 'Past Show',
          venue: 'Old Hall',
          category: 'theatre',
          dateTime: pastDate(3),
          ticketPrice: 40,
          seatsAvailable: 50,
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-LATER',
          name: 'Later Concert',
          venue: 'Stadium',
          category: 'concert',
          dateTime: futureDate(20),
          ticketPrice: 90,
          seatsAvailable: 500,
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-SOON',
          name: 'Sooner Match',
          venue: 'Sports Complex',
          category: 'sports',
          dateTime: futureDate(5),
          ticketPrice: 60,
          seatsAvailable: 300,
        });

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(2);
      expect(res.body.events[0].eventCode).toBe('EVT-SOON');
      expect(res.body.events[1].eventCode).toBe('EVT-LATER');
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      const seed = [
        {
          eventCode: 'EVT-ROCK',
          name: 'Midnight Rock Live',
          venue: 'Madison Square',
          category: 'concert',
          dateTime: futureDate(5),
          ticketPrice: 120,
          seatsAvailable: 150,
        },
        {
          eventCode: 'EVT-JS',
          name: 'React & Node Conf',
          venue: 'Tech Hub',
          category: 'conference',
          dateTime: futureDate(12),
          ticketPrice: 250,
          seatsAvailable: 80,
        },
        {
          eventCode: 'EVT-PLAY',
          name: 'Hamlet Modern',
          venue: 'Grand Theatre',
          category: 'theatre',
          dateTime: futureDate(25),
          ticketPrice: 45,
          seatsAvailable: 60,
        },
      ];

      for (const evt of seed) {
        await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(evt);
      }
    });

    it('filters by name, venue, category, price range, and date range', async () => {
      const byCategory = await request(app)
        .get('/api/events/search?category=concert')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byCategory.status).toBe(200);
      expect(byCategory.body.events).toHaveLength(1);
      expect(byCategory.body.events[0].eventCode).toBe('EVT-ROCK');

      const byPrice = await request(app)
        .get('/api/events/search?minPrice=40&maxPrice=130')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byPrice.status).toBe(200);
      expect(byPrice.body.events.map((e) => e.eventCode)).toEqual([
        'EVT-ROCK',
        'EVT-PLAY',
      ]);

      const byNameAndVenue = await request(app)
        .get('/api/events/search?name=react&venue=tech')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byNameAndVenue.status).toBe(200);
      expect(byNameAndVenue.body.events).toHaveLength(1);
      expect(byNameAndVenue.body.events[0].eventCode).toBe('EVT-JS');

      const start = futureDate(10);
      const end = futureDate(20);
      const byDateRange = await request(app)
        .get(`/api/events/search?startDate=${encodeURIComponent(start)}&endDate=${encodeURIComponent(end)}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(byDateRange.status).toBe(200);
      expect(byDateRange.body.events).toHaveLength(1);
      expect(byDateRange.body.events[0].eventCode).toBe('EVT-JS');
    });
  });

  describe('PUT /api/events/:id & DELETE /api/events/:id', () => {
    it('allows admin to update an event and rejects duplicate eventCode', async () => {
      const first = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-1',
          name: 'Event One',
          venue: 'Venue 1',
          category: 'concert',
          dateTime: futureDate(8),
          ticketPrice: 50,
          seatsAvailable: 100,
        });

      const second = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-2',
          name: 'Event Two',
          venue: 'Venue 2',
          category: 'sports',
          dateTime: futureDate(9),
          ticketPrice: 70,
          seatsAvailable: 100,
        });

      const dupRes = await request(app)
        .put(`/api/events/${second.body.event.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'EVT-1' });
      expect(dupRes.status).toBe(409);

      const updateRes = await request(app)
        .put(`/api/events/${first.body.event.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Event One Updated', ticketPrice: 65 });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.event.name).toBe('Event One Updated');
      expect(Number(updateRes.body.event.ticketPrice)).toBe(65);
    });

    it('allows admin to delete an event and forbids regular users', async () => {
      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-DEL',
          name: 'Deletable Event',
          venue: 'Hall',
          category: 'theatre',
          dateTime: futureDate(6),
          ticketPrice: 30,
          seatsAvailable: 40,
        });

      const forbidden = await request(app)
        .delete(`/api/events/${created.body.event.id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(forbidden.status).toBe(403);

      const deleted = await request(app)
        .delete(`/api/events/${created.body.event.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(deleted.status).toBe(200);

      const notFound = await request(app)
        .delete(`/api/events/${created.body.event.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(notFound.status).toBe(404);
    });
  });
});
