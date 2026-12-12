import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Search, ShieldCheck, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  { index: '01', name: 'Concerts', detail: 'Live music tours, symphonies, and arena performances.' },
  { index: '02', name: 'Conferences', detail: 'Developer summits, industry keynotes, and workshops.' },
  { index: '03', name: 'Sports', detail: 'Championship matches, derbies, and stadium fixtures.' },
  { index: '04', name: 'Theatre', detail: 'Stage plays, revivals, and performing arts.' },
];

const CAPABILITIES = [
  {
    index: '01',
    icon: Search,
    title: 'Multi-Criteria Discovery',
    description:
      'Filter upcoming events by event name, venue, category, date range, or ticket price range in real time.',
  },
  {
    index: '02',
    icon: Ticket,
    title: 'Atomic Seat Reservation',
    description:
      'Select your exact ticket quantity with live seat availability checks, total price calculation, and instant confirmation.',
  },
  {
    index: '03',
    icon: Calendar,
    title: 'Pre-Event Cancellation',
    description:
      'Track all reservations in My Bookings and cancel confirmed tickets any time before an event begins to release seats.',
  },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <main className="bg-white text-black">
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-8 sm:py-20">
        <div className="grid grid-cols-12 gap-8 border-b border-[#E5E7EB] pb-14">
          <div className="col-span-12 lg:col-span-8">
            <p className="eyebrow mb-4">EventGrid Ticketing System</p>
            <h1 className="text-4xl font-bold leading-[1.08] tracking-[-0.025em] text-black sm:text-[3.75rem]">
              Precision Event Discovery &amp; Seat Booking.
            </h1>
            <p className="lead mt-6 max-w-2xl">
              EventGrid connects attendees and organizers on a single structured platform. Browse upcoming schedules, reserve seats atomically, and manage bookings or venue capacity without friction.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {user ? (
                <Link
                  to="/events"
                  className="swiss-button uppercase tracking-[0.06em]"
                >
                  Browse Events
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/auth?mode=register"
                    className="swiss-button uppercase tracking-[0.06em]"
                  >
                    Get Started
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/auth?mode=login"
                    className="swiss-button swiss-button--outline uppercase tracking-[0.06em]"
                  >
                    Log In
                  </Link>
                </>
              )}
            </div>
          </div>

          <aside className="col-span-12 border border-[#E5E7EB] bg-[#F5F5F5] p-6 lg:col-span-4">
            <p className="eyebrow mb-4">Supported Categories</p>
            <ul className="divide-y divide-[#E5E7EB]">
              {CATEGORIES.map((cat) => (
                <li key={cat.index} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs font-semibold text-[#DC2626]">
                      {cat.index}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-black">{cat.name}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#4B5563]">
                        {cat.detail}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        </div>

        {/* Core Capabilities */}
        <div className="border-b border-[#E5E7EB] py-14">
          <div className="mb-10 grid grid-cols-12 gap-6">
            <div className="col-span-12 md:col-span-6">
              <p className="eyebrow mb-2">Platform Architecture</p>
              <h2 className="text-2xl font-bold tracking-tight text-black sm:text-3xl">
                Built for Reliable Reservations
              </h2>
            </div>
            <div className="col-span-12 flex items-end md:col-span-6">
              <p className="text-sm leading-relaxed text-[#4B5563]">
                Every booking and cancellation runs inside a PostgreSQL transaction so seat counts always stay accurate and past events are automatically locked.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.index}
                  className="border border-[#E5E7EB] bg-white p-6"
                >
                  <div className="mb-5 flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                    <span className="font-mono text-xs font-semibold text-[#DC2626]">
                      {item.index}
                    </span>
                    <Icon className="h-4 w-4 text-black" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-black">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>

        {/* Role Workflows */}
        <div className="grid grid-cols-12 gap-8 border-b border-[#E5E7EB] py-14">
          <div className="col-span-12 border border-[#E5E7EB] bg-[#F5F5F5] p-6 md:col-span-6">
            <p className="eyebrow mb-2">For Attendees</p>
            <h3 className="text-xl font-bold text-black">
              Fast Discovery &amp; Self-Service Bookings
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#4B5563]">
              <li className="border-t border-[#E5E7EB] pt-2.5">
                Create an account or sign in with JWT-secured authentication.
              </li>
              <li className="border-t border-[#E5E7EB] pt-2.5">
                Browse upcoming events with automatic sold-out and started-event states.
              </li>
              <li className="border-t border-[#E5E7EB] pt-2.5">
                View full booking history and cancel upcoming tickets in one click.
              </li>
            </ul>
          </div>

          <div className="col-span-12 border border-[#E5E7EB] bg-white p-6 md:col-span-6">
            <div className="mb-2 flex items-center justify-between">
              <p className="eyebrow">For Organizers (Admin)</p>
              <ShieldCheck className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-bold text-black">
              Complete Event &amp; Capacity Control
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#4B5563]">
              <li className="border-t border-[#E5E7EB] pt-2.5">
                Publish new events with unique event codes, pricing, and initial seat counts.
              </li>
              <li className="border-t border-[#E5E7EB] pt-2.5">
                Update event schedules or remove listings from the admin console.
              </li>
              <li className="border-t border-[#E5E7EB] pt-2.5">
                Expand venue capacity at any time by adding seats directly to live events.
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="grid grid-cols-12 items-center gap-6 py-14">
          <div className="col-span-12 md:col-span-8">
            <p className="eyebrow mb-2">Ready to Book</p>
            <h2 className="text-2xl font-bold tracking-tight text-black sm:text-3xl">
              Reserve your next seat on EventGrid.
            </h2>
          </div>
          <div className="col-span-12 flex flex-wrap gap-3 md:col-span-4 md:justify-end">
            <Link
              to="/auth?mode=register"
              className="swiss-button uppercase tracking-[0.06em]"
            >
              Sign Up
            </Link>
            <Link
              to="/auth?mode=login"
              className="swiss-button swiss-button--outline uppercase tracking-[0.06em]"
            >
              Log In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E5E7EB] bg-[#F5F5F5]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-6 text-xs text-[#4B5563] sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-2 font-bold text-black">
            <span className="inline-block h-2.5 w-2.5 bg-[#DC2626]" aria-hidden="true" />
            <span>EVENTGRID</span>
          </div>
          <p>Event Ticket Booking System · React, Express &amp; PostgreSQL</p>
        </div>
      </footer>
    </main>
  );
}
