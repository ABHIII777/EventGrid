import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { db, pool } from './index.js';
import { events, users } from './schema.js';

async function seed() {
  console.log('Seeding EventGrid database...');

  const adminHash = await bcrypt.hash('admin123', 10);
  const userHash = await bcrypt.hash('user123', 10);

  await db
    .insert(users)
    .values([
      {
        name: 'EventGrid Admin',
        email: 'admin@eventgrid.io',
        passwordHash: adminHash,
        role: 'admin',
      },
      {
        name: 'Alex Rivera',
        email: 'alex@eventgrid.io',
        passwordHash: userHash,
        role: 'user',
      },
    ])
    .onConflictDoNothing({ target: users.email });

  const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

  await db
    .insert(events)
    .values([
      {
        eventCode: 'EG-CONF-2027',
        name: 'Cloud & AI Architecture Summit',
        venue: 'Moscone West, San Francisco',
        category: 'conference',
        dateTime: daysFromNow(14),
        ticketPrice: '199.00',
        seatsAvailable: 120,
      },
      {
        eventCode: 'EG-MUS-2027',
        name: 'Neon Horizons Symphony',
        venue: 'Walt Disney Concert Hall, LA',
        category: 'concert',
        dateTime: daysFromNow(7),
        ticketPrice: '85.00',
        seatsAvailable: 45,
      },
      {
        eventCode: 'EG-SPT-2027',
        name: 'Premier City Derby Final',
        venue: 'Metro Arena, Chicago',
        category: 'sports',
        dateTime: daysFromNow(21),
        ticketPrice: '110.00',
        seatsAvailable: 300,
      },
      {
        eventCode: 'EG-THR-2027',
        name: 'The Glass Menagerie Revival',
        venue: 'Lyceum Theatre, New York',
        category: 'theatre',
        dateTime: daysFromNow(10),
        ticketPrice: '65.00',
        seatsAvailable: 0,
      },
    ])
    .onConflictDoNothing({ target: events.eventCode });

  console.log('Seed complete!');
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
