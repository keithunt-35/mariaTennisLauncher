# Maria Tennis Tournament Manager

A local-first tennis tournament management platform for administrators, officials, players, members, and public visitors.

## Current status

Phase 1 foundation work is in progress. This branch contains the Next.js application scaffold, strict TypeScript configuration, Tailwind CSS, linting, formatting, Vitest, Playwright smoke coverage, and a local PostgreSQL environment. Authentication, database schema, tournament records, and other product modules are not implemented in this branch.

See:

- [`PROJECT_BRIEF.md`](PROJECT_BRIEF.md) for product scope;
- [`REQUIREMENTS.md`](REQUIREMENTS.md) for testable requirements;
- [`DESIGN.md`](DESIGN.md) for architecture and data design;
- [`TASKS.md`](TASKS.md) for delivery order;
- [`ASSUMPTIONS.md`](ASSUMPTIONS.md) for approved defaults and open decisions;
- [`docs/DEPENDENCIES.md`](docs/DEPENDENCIES.md) for the reviewed runtime and package baseline.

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

Start PostgreSQL and wait for its health check:

```bash
npm run db:up
npm run db:check
```

Useful commands:

```bash
npm run db:status
npm run db:logs
npm run db:psql
npm run db:down
```

`db:down` stops the container without deleting the named data volume. The database listens only on `127.0.0.1` by default. The current `DATABASE_URL` uses the local owner role for migrations and administration; the schema PR will introduce a separate least-privilege application role. Do not commit `.env` or use the example credentials outside local development.

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Quality commands

```bash
npm run format:check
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

Product code belongs under `src/modules/<module>` and separates domain, application, infrastructure, and presentation concerns. Domain logic must remain independent of Next.js, React, Prisma, and Auth.js. Shared presentation components belong in `src/components`; small platform utilities belong in `src/lib`.

## Local defaults

- Timezone: `Africa/Kampala`
- Currency: `UGX`
- Language: English

No real player or tournament data should be committed. Future development seeds must use clearly labelled synthetic records.
