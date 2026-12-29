import Link from "next/link";

const capabilities = [
  "Tournament administration",
  "Player and member portal",
  "Public draws, schedules, and results",
] as const;

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-canvas text-ink">
      <div aria-hidden="true" className="court-glow" />

      <section className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-8 sm:px-10 lg:px-16">
        <header className="flex items-center gap-3" aria-label="Maria Tennis">
          <span className="grid size-10 place-items-center rounded-full bg-tennis-yellow text-xl font-black text-deep-green shadow-sm">
            M
          </span>
          <div>
            <p className="text-sm font-bold tracking-[0.18em] text-deep-green uppercase">
              Maria Tennis
            </p>
            <p className="text-xs text-muted">Tournament management</p>
          </div>
        </header>

        <div className="grid flex-1 items-center gap-14 py-16 lg:grid-cols-[1.2fr_0.8fr] lg:py-24">
          <div className="max-w-3xl">
            <p className="mb-5 inline-flex rounded-full border border-forest/15 bg-white/75 px-4 py-2 text-xs font-bold tracking-[0.14em] text-forest uppercase shadow-sm backdrop-blur">
              Foundation phase
            </p>
            <h1 className="text-balance text-5xl leading-[1.02] font-black tracking-[-0.045em] text-deep-green sm:text-6xl lg:text-7xl">
              Every match.
              <span className="block text-court-blue">
                One clear tournament.
              </span>
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-muted sm:text-xl">
              A local-first platform for organizers, players, officials, and
              spectators. The application foundation is being built from the
              approved tournament specification.
            </p>
            <Link
              className="mt-7 inline-flex min-h-11 items-center rounded-full bg-deep-green px-6 py-3 font-bold text-white transition-colors hover:bg-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-green"
              href="/demo"
            >
              Open persisted demo
            </Link>
          </div>

          <aside className="rounded-[2rem] border border-forest/10 bg-white/85 p-7 shadow-[0_30px_80px_-40px_rgba(5,54,39,0.45)] backdrop-blur sm:p-9">
            <div className="mb-7 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-[0.15em] text-court-blue uppercase">
                  Product scope
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-deep-green">
                  Three connected experiences
                </h2>
              </div>
              <span className="size-3 rounded-full bg-tennis-yellow shadow-[0_0_0_7px_rgba(210,232,53,0.18)]" />
            </div>

            <ul className="space-y-3">
              {capabilities.map((capability, index) => (
                <li
                  className="flex items-center gap-4 rounded-2xl border border-forest/8 bg-off-white px-4 py-4"
                  key={capability}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-deep-green text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="font-semibold text-charcoal">
                    {capability}
                  </span>
                </li>
              ))}
            </ul>

            <p className="mt-7 border-t border-forest/10 pt-5 text-sm leading-6 text-muted">
              No tournament records are shown until they exist in the database
              and are explicitly published.
            </p>
          </aside>
        </div>

        <footer className="flex flex-col gap-2 border-t border-forest/10 pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>Local development foundation</p>
          <p>Africa/Kampala · UGX</p>
        </footer>
      </section>
    </main>
  );
}
