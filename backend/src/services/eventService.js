import { and, asc, eq, gte, ilike, lte, ne, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { events } from '../db/schema.js';
import { AppError } from '../utils/errors.js';

function parseEventId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('Invalid event ID', 400);
  }
  return id;
}

function validateEventPayload(payload, { isUpdate = false } = {}) {
  const data = {};

  if (!isUpdate || payload.eventCode !== undefined) {
    const code = typeof payload.eventCode === 'string' ? payload.eventCode.trim() : '';
    if (!code) throw new AppError('Event code is required', 400);
    data.eventCode = code;
  }

  if (!isUpdate || payload.name !== undefined) {
    const name = typeof payload.name === 'string' ? payload.name.trim() : '';
    if (!name) throw new AppError('Event name is required', 400);
    data.name = name;
  }

  if (!isUpdate || payload.venue !== undefined) {
    const venue = typeof payload.venue === 'string' ? payload.venue.trim() : '';
    if (!venue) throw new AppError('Event venue is required', 400);
    data.venue = venue;
  }

  if (!isUpdate || payload.category !== undefined) {
    const category = typeof payload.category === 'string' ? payload.category.trim().toLowerCase() : '';
    if (!category) throw new AppError('Event category is required', 400);
    data.category = category;
  }

  if (!isUpdate || payload.dateTime !== undefined) {
    const parsedDate = new Date(payload.dateTime);
    if (!payload.dateTime || Number.isNaN(parsedDate.getTime())) {
      throw new AppError('Valid event dateTime is required', 400);
    }
    data.dateTime = parsedDate;
  }

  if (!isUpdate || payload.ticketPrice !== undefined) {
    const price = Number(payload.ticketPrice);
    if (Number.isNaN(price) || price < 0) {
      throw new AppError('Ticket price must be a non-negative number', 400);
    }
    data.ticketPrice = price.toFixed(2);
  }

  if (!isUpdate || payload.seatsAvailable !== undefined) {
    const seats = Number(payload.seatsAvailable);
    if (!Number.isInteger(seats) || seats < 0) {
      throw new AppError('Seats available must be a whole number >= 0', 400);
    }
    data.seatsAvailable = seats;
  }

  return data;
}

/**
 * Create a new event (Admin only). Enforces unique eventCode.
 */
export async function createEvent(payload) {
  const data = validateEventPayload(payload);

  const existing = await db
    .select({ id: events.id })
    .from(events)
    .where(eq(events.eventCode, data.eventCode))
    .limit(1);

  if (existing.length > 0) {
    throw new AppError(`Event code '${data.eventCode}' already exists`, 409);
  }

  const [created] = await db.insert(events).values(data).returning();
  return created;
}

/**
 * List all upcoming events ordered chronologically.
 */
export async function listUpcomingEvents() {
  return db
    .select()
    .from(events)
    .where(gte(events.dateTime, new Date()))
    .orderBy(asc(events.dateTime));
}

/**
 * Search and filter events by name, venue, category, date range, and price range.
 */
export async function searchEvents(filters = {}) {
  const conditions = [];

  if (filters.includePast !== 'true') {
    conditions.push(gte(events.dateTime, new Date()));
  }

  if (filters.name) {
    conditions.push(ilike(events.name, `%${filters.name.trim()}%`));
  }

  if (filters.venue) {
    conditions.push(ilike(events.venue, `%${filters.venue.trim()}%`));
  }

  if (filters.category) {
    conditions.push(ilike(events.category, filters.category.trim()));
  }

  if (filters.startDate) {
    const start = new Date(filters.startDate);
    if (!Number.isNaN(start.getTime())) {
      conditions.push(gte(events.dateTime, start));
    }
  }

  if (filters.endDate) {
    const end = new Date(filters.endDate);
    if (!Number.isNaN(end.getTime())) {
      conditions.push(lte(events.dateTime, end));
    }
  }

  if (filters.minPrice !== undefined && filters.minPrice !== '') {
    const min = Number(filters.minPrice);
    if (!Number.isNaN(min)) {
      conditions.push(gte(sql`CAST(${events.ticketPrice} AS NUMERIC)`, min));
    }
  }

  if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
    const max = Number(filters.maxPrice);
    if (!Number.isNaN(max)) {
      conditions.push(lte(sql`CAST(${events.ticketPrice} AS NUMERIC)`, max));
    }
  }

  const query = db.select().from(events);
  if (conditions.length > 0) {
    return query.where(and(...conditions)).orderBy(asc(events.dateTime));
  }
  return query.orderBy(asc(events.dateTime));
}

/**
 * Update an existing event's details (Admin only). Enforces unique eventCode.
 */
export async function updateEvent(rawId, payload) {
  const id = parseEventId(rawId);
  const data = validateEventPayload(payload, { isUpdate: true });

  const [existing] = await db
    .select()
    .from(events)
    .where(eq(events.id, id))
    .limit(1);

  if (!existing) {
    throw new AppError('Event not found', 404);
  }

  if (data.eventCode) {
    const conflict = await db
      .select({ id: events.id })
      .from(events)
      .where(and(eq(events.eventCode, data.eventCode), ne(events.id, id)))
      .limit(1);

    if (conflict.length > 0) {
      throw new AppError(`Event code '${data.eventCode}' already exists`, 409);
    }
  }

  const [updated] = await db
    .update(events)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(events.id, id))
    .returning();

  return updated;
}

/**
 * Delete an event by ID (Admin only).
 */
export async function deleteEvent(rawId) {
  const id = parseEventId(rawId);

  const [deleted] = await db
    .delete(events)
    .where(eq(events.id, id))
    .returning();

  if (!deleted) {
    throw new AppError('Event not found', 404);
  }

  return deleted;
}
