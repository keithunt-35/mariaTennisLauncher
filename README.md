# Maria Tennis Tournament Manager

A local-first tennis tournament management platform for administrators, officials, players, members, and public visitors.

## Current status

Phase 2 foundation work is in progress. The application includes the Next.js shell, automated quality checks, local PostgreSQL, organization and identity records, player profiles and privacy controls, development tournament/event records, least-privilege runtime database access, shared domain foundations, and a persisted public demo. Authentication, entries, draws, scoring, scheduling, rankings, payments, and administrative workflows remain incomplete.

See:

- [`PROJECT_BRIEF.md`](PROJECT_BRIEF.md) for product scope;
- [`REQUIREMENTS.md`](REQUIREMENTS.md) for testable requirements;
- [`DESIGN.md`](DESIGN.md) for architecture and data design;
- [`TASKS.md`](TASKS.md) for delivery order;
- [`ASSUMPTIONS.md`](ASSUMPTIONS.md) for approved defaults and open decisions;
- [`DATABASE.md`](DATABASE.md) for the relational contract and migration workflow;
- [`docs/DEPENDENCIES.md`](docs/DEPENDENCIES.md) for the reviewed runtime and package baseline;
- [`docs/OBSERVABILITY.md`](docs/OBSERVABILITY.md) for error, correlation, and logging policy.

## Requirements

- Node.js 22.22.2 or later in the Node 22 release line
- npm 10.9 or later
- Docker Desktop or another Docker Engine with Compose

The repository pins Node.js 22.24.0 in `.nvmrc`. Run `nvm use` before installing dependencies.

## Install

```bash
npm install
```

## Local PostgreSQL

Create your private environment file and review its local-only credentials:

```bash
cp .env.example .env
```

Start PostgreSQL, apply migrations, and verify the contract:

```bash
npm run db:up
npm run db:check
npm run db:migrate
npm run db:verify
npm run test:integration
```

Useful commands:

```bash
npm run db:status
npm run db:logs
npm run db:psql
npm run db:down
```

`db:down` stops the container without deleting the named data volume. The database listens only on `127.0.0.1`. `DATABASE_URL` uses the non-superuser runtime role; `DIRECT_URL` is reserved for migrations and local administration. Do not commit `.env` or use the example credentials outside local development.

## Development demo

Create the clearly labelled synthetic records and start the application:

```bash
npm run seed:demo
npm run dev
```

Open [http://localhost:3000/demo](http://localhost:3000/demo). The seed is idempotent and every displayed tournament and player is marked as development data. It does not create draws, scores, schedules, rankings, payments, or real personal information.

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Quality commands

```bash
npm run format:check
npm run boundaries
npm run lint
npm run typecheck
npm test
npm run build
```

Run all non-browser quality checks with:

```bash
npm run check
```

## Browser tests

Install the Playwright Chromium browser once:

```bash
npx playwright install chromium
```

Then run:

```bash
npm run test:e2e
```

Playwright checks desktop Chromium and a mobile Chrome viewport.

## Architecture boundaries

Product code belongs under `src/modules/<module>` and separates domain, application, infrastructure, presentation, and explicit contract concerns. Domain logic must remain independent of Next.js, React, Prisma, Auth.js, and Node runtime APIs. `npm run boundaries` enforces these dependency rules. Shared presentation components belong in `src/components`; the deliberately small shared kernel, typed application errors, and correlation-aware server logging belong in `src/lib`.

## Local defaults

- Timezone: `Africa/Kampala`
- Currency: `UGX`
- Language: English

No real player or tournament data should be committed. Future development seeds must use clearly labelled synthetic records.
