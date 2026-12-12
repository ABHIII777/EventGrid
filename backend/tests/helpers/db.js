import { db } from '../../src/db/index.js';
import { bookings, events, users } from '../../src/db/schema.js';

/**
 * Truncate all tables in dependency order to ensure clean test isolation.
 */
export async function resetDatabase() {
  await db.delete(bookings);
  await db.delete(events);
  await db.delete(users);
}
