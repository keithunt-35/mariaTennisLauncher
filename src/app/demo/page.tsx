import { Suspense } from "react";
import { connection } from "next/server";

import { db } from "@/prisma/db";

export const metadata = {
  title: "Development Demo",
  description: "Synthetic local-development tournament records.",
};

export default function DemoPage() {
  return (
    <main className="min-h-screen bg-canvas px-5 py-10 text-ink sm:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 rounded-3xl bg-deep-green p-7 text-white sm:p-10">
          <p className="text-sm font-bold tracking-[0.16em] text-tennis-yellow uppercase">
            Development demo
          </p>
          <h1 className="mt-3 text-4xl font-black sm:text-5xl">
            Maria Tennis Tournament Manager
          </h1>
          <p className="mt-4 max-w-3xl text-green-50">
            Every record on this page is synthetic test data. It does not
            represent a real player, tournament, payment, draw, or result.
          </p>
        </header>

        <Suspense fallback={<DemoLoading />}>
          <DemoRecords />
        </Suspense>
      </div>
    </main>
  );
}

async function DemoRecords() {
  await connection();

  const organization = await db.orm.public.Organization.where({
    slug: "maria-tennis-demo",
  }).first();

  if (!organization) {
    return (
      <section className="rounded-3xl border border-forest/15 bg-white p-8">
        <h2 className="text-2xl font-bold text-deep-green">
          Demo data is not seeded
        </h2>
        <p className="mt-3 text-muted">
          Run <code className="font-mono">npm run seed:demo</code>, then reload
          this page.
        </p>
      </section>
    );
  }

  const [tournament, players] = await Promise.all([
    db.orm.public.Tournament.where({
      organizationId: organization.id,
      slug: "december-tennis-championship-demo",
    }).first(),
    db.orm.public.PlayerProfile.where({
      organizationId: organization.id,
      isPublic: true,
    }).all(),
  ]);

  if (!tournament) return null;

  const events = await db.orm.public.Event.where({
    organizationId: organization.id,
    tournamentId: tournament.id,
  }).all();

  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
      <section className="rounded-3xl border border-forest/15 bg-white p-7 shadow-sm">
        <p className="text-xs font-bold tracking-[0.14em] text-court-blue uppercase">
          Public tournament preview
        </p>
        <h2 className="mt-2 text-3xl font-black text-deep-green">
          {tournament.name}
        </h2>
        <p className="mt-3 text-muted">{tournament.description}</p>
        <dl className="mt-6 grid gap-4 rounded-2xl bg-off-white p-5 sm:grid-cols-2">
          <Detail label="Venue" value={tournament.venueName ?? "Not set"} />
          <Detail label="Location" value={tournament.location ?? "Not set"} />
          <Detail label="Status" value={label(tournament.status)} />
          <Detail
            label="Dates"
            value={`${formatDate(tournament.startDate)} – ${formatDate(tournament.endDate)}`}
          />
        </dl>

        <h3 className="mt-8 text-xl font-bold text-deep-green">Events</h3>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {events.map((event) => (
            <li
              className="rounded-2xl border border-forest/10 p-4"
              key={event.id}
            >
              <p className="font-bold text-charcoal">{event.name}</p>
              <p className="mt-1 text-sm text-muted">
                {label(event.drawFormat)} · {label(event.eventType)}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl border border-forest/15 bg-white p-7 shadow-sm">
        <p className="text-xs font-bold tracking-[0.14em] text-court-blue uppercase">
          Public profiles
        </p>
        <h2 className="mt-2 text-2xl font-black text-deep-green">
          Demo players
        </h2>
        <ul className="mt-5 space-y-3">
          {players.map((player, index) => (
            <li
              className="flex items-center gap-3 rounded-2xl bg-off-white p-4"
              key={player.id}
            >
              <span className="grid size-9 place-items-center rounded-full bg-tennis-yellow font-black text-deep-green">
                {index + 1}
              </span>
              <div>
                <p className="font-bold text-charcoal">
                  {player.firstName} {player.lastName}
                </p>
                <p className="text-sm text-muted">{player.countryCode}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Detail({ label: term, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-bold tracking-wide text-muted uppercase">
        {term}
      </dt>
      <dd className="mt-1 font-semibold text-charcoal">{value}</dd>
    </div>
  );
}

function DemoLoading() {
  return (
    <section className="rounded-3xl border border-forest/15 bg-white p-8 text-muted">
      Loading persisted demo records…
    </section>
  );
}

function formatDate(value: Date): string {
  return new Intl.DateTimeFormat("en-UG", {
    dateStyle: "medium",
    timeZone: "Africa/Kampala",
  }).format(value);
}

function label(value: string): string {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
