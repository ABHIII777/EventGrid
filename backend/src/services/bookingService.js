import { desc, eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { bookings, events } from '../db/schema.js';
import { AppError } from '../utils/errors.js';

function parseId(rawId, label = 'ID') {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return id;
}

/**
 * Book tickets for an upcoming event inside an atomic transaction.
 * Enforces whole-number ticket count >= 1, <= seatsAvailable, and no past events.
 */
export async function bookTickets({ userId, eventId: rawEventId, tickets: rawTickets }) {
  const eventId = parseId(rawEventId, 'event ID');
  const tickets = typeof rawTickets === 'number' ? rawTickets : Number(rawTickets);

  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new AppError('Tickets must be a whole number of at least 1', 400);
  }

  return db.transaction(async (tx) => {
    const [event] = await tx
      .select()
      .from(events)
      .where(eq(events.id, eventId))
      .limit(1);

    if (!event) {
      throw new AppError('Event not found', 404);
    }

    if (new Date(event.dateTime) <= new Date()) {
      throw new AppError('Cannot book tickets for a past or already started event', 400);
    }

    if (tickets > event.seatsAvailable) {
      throw new AppError(
        `Only ${event.seatsAvailable} seat(s) available for this event`,
        400
      );
    }

    const totalPrice = (Number(event.ticketPrice) * tickets).toFixed(2);

    const [updatedEvent] = await tx
      .update(events)
      .set({
        seatsAvailable: event.seatsAvailable - tickets,
        updatedAt: new Date(),
      })
      .where(eq(events.id, eventId))
      .returning();

    const [booking] = await tx
      .insert(bookings)
      .values({
        userId,
        eventId,
        tickets,
        totalPrice,
        status: 'confirmed',
      })
      .returning();

    return { booking, event: updatedEvent };
  });
}

/**
 * Add seats to an existing event (Admin only).
 */
export async function addSeatsToEvent({ eventId: rawEventId, seats: rawSeats }) {
  const eventId = parseId(rawEventId, 'event ID');
  const seats = typeof rawSeats === 'number' ? rawSeats : Number(rawSeats);

  if (!Number.isInteger(seats) || seats < 1) {
    throw new AppError('Seats to add must be a whole number of at least 1', 400);
  }

  const [existing] = await db
    .select()
    .from(events)
    .where(eq(events.id, eventId))
    .limit(1);

  if (!existing) {
    throw new AppError('Event not found', 404);
  }

  const [updated] = await db
    .update(events)
    .set({
      seatsAvailable: existing.seatsAvailable + seats,
      updatedAt: new Date(),
    })
    .where(eq(events.id, eventId))
    .returning();

  return updated;
}

/**
 * Retrieve all bookings belonging to the authenticated user, joined with event details.
 */
export async function getUserBookings(userId) {
  const rows = await db
    .select({
      booking: bookings,
      event: events,
    })
    .from(bookings)
    .innerJoin(events, eq(bookings.eventId, events.id))
    .where(eq(bookings.userId, userId))
    .orderBy(desc(bookings.bookedAt));

  return rows.map(({ booking, event }) => ({
    ...booking,
    event,
  }));
}

/**
 * Cancel a confirmed booking before the event starts and restore seats atomically.
 */
export async function cancelBooking({ userId, bookingId: rawBookingId }) {
  const bookingId = parseId(rawBookingId, 'booking ID');

  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(bookings)
      .where(eq(bookings.id, bookingId))
      .limit(1);

    if (!existing) {
      throw new AppError('Booking not found', 404);
    }

    if (existing.userId !== userId) {
      throw new AppError('You are not authorized to cancel this booking', 403);
    }

    if (existing.status === 'cancelled') {
      throw new AppError('Booking is already cancelled', 400);
    }

    const [event] = await tx
      .select()
      .from(events)
      .where(eq(events.id, existing.eventId))
      .limit(1);

    if (!event) {
      throw new AppError('Associated event not found', 404);
    }

    if (new Date(event.dateTime) <= new Date()) {
      throw new AppError('Cannot cancel a booking after the event has started', 400);
    }

    const [updatedBooking] = await tx
      .update(bookings)
      .set({ status: 'cancelled' })
      .where(eq(bookings.id, bookingId))
      .returning();

    const [updatedEvent] = await tx
      .update(events)
      .set({
        seatsAvailable: event.seatsAvailable + existing.tickets,
        updatedAt: new Date(),
      })
      .where(eq(events.id, event.id))
      .returning();

    return { booking: updatedBooking, event: updatedEvent };
  });
}
