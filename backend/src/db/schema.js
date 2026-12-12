import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  numeric,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: varchar('role', { length: 20 }).notNull().default('user'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const events = pgTable('events', {
  id: serial('id').primaryKey(),
  eventCode: varchar('event_code', { length: 64 }).notNull().unique(),
  name: varchar('name', { length: 200 }).notNull(),
  venue: varchar('venue', { length: 200 }).notNull(),
  category: varchar('category', { length: 80 }).notNull(),
  dateTime: timestamp('date_time', { withTimezone: true }).notNull(),
  ticketPrice: numeric('ticket_price', { precision: 10, scale: 2 }).notNull(),
  seatsAvailable: integer('seats_available').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  eventId: integer('event_id')
    .notNull()
    .references(() => events.id, { onDelete: 'cascade' }),
  tickets: integer('tickets').notNull(),
  totalPrice: numeric('total_price', { precision: 10, scale: 2 }).notNull(),
  bookedAt: timestamp('booked_at', { withTimezone: true }).defaultNow().notNull(),
  status: varchar('status', { length: 20 }).notNull().default('confirmed'),
});
