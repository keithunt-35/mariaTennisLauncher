# Dependency Baseline

**Reviewed:** 27 December 2026  
**Scope:** Phase 1 scaffold and quality tooling

The versions below were checked against package engine/peer metadata and the documentation bundled with Next.js 16.5.3 under `node_modules/next/dist/docs`.

## Runtime

| Package | Version | Decision |
|---|---:|---|
| Node.js | 22.24.0 | Pinned in `.nvmrc`; satisfies Next.js, Vitest 5, jsdom 31, and the published Prisma 8 engine requirement. |
| npm | 10.9.9 | Recorded in `packageManager`. |
| Next.js | 16.5.3 | Current stable release inspected for this scaffold. Uses App Router, Turbopack, Cache Components, and Partial Prefetching. |
| React / React DOM | 19.3.1 | Compatible with Next.js 16.5.3 peer requirements. |
| TypeScript | 5.9.3 | Compatible with `eslint-config-next`, which currently declares TypeScript `<6.1.0`. |
| Tailwind CSS | 4.3.5 | Uses the Next.js-documented `@tailwindcss/turbopack` loader. |

## Quality tooling

| Package | Version | Decision |
|---|---:|---|
| ESLint | 9.39.5 | Latest major accepted by the transitive `eslint-plugin-import` peer range in this Next.js release. ESLint 10 was rejected because it produced peer-resolution conflicts. Recheck on each Next.js upgrade. |
| Prettier | 3.10.3 | Formats source/configuration files. Long-lived product specification Markdown is excluded to prevent unrelated table reformatting. |
| Vitest | 5.1.2 | Unit/component test runner. |
| jsdom | 31.3.0 | Requires Node 22.22.2 or later, which drives the runtime floor. |
| React Testing Library | 16.3.3 | Synchronous Server Component and Client Component tests. Async Server Components will use Playwright, per the bundled Next.js testing guide. |
| Playwright | 1.66.1 | Desktop Chromium and Pixel 7 viewport smoke tests. |

## Local database

| Component | Version | Decision |
|---|---:|---|
| PostgreSQL | 18.7 | Pinned to the current minor release of the mature PostgreSQL 18 line. PostgreSQL 19.0 was released in November 2026, but the project avoids adopting a new database major before ORM and extension compatibility is exercised. PostgreSQL 18 remains supported through November 2030. |
| Prisma ORM | 8.0.1 | PostgreSQL support is GA in Prisma 8. The project uses the contract workflow, generated `contract.json`/`contract.d.ts`, on-disk migrations, and the direct PostgreSQL driver. Prisma 7.10.1 was rejected because its CLI dependency tree reported four high-severity vulnerabilities. |
| Docker image | `postgres:18.7-alpine` | Official image pinned by immutable digest. PostgreSQL 18 stores its versioned data directory under a volume mounted at `/var/lib/postgresql`, following the official image guidance. |
| Database timezone | UTC | Persist instants consistently; the application renders `Africa/Kampala` by default. |
| Host exposure | `127.0.0.1` only | Prevents the development database from listening on external network interfaces by default. |
| Initial role | Local owner only | `DATABASE_URL` is reserved for migrations/administration in this PR. The schema PR creates and tests a separate least-privilege application role before runtime database access is added. |

## Deferred compatibility decisions

These packages are intentionally not installed by the scaffold PR:

- **Authentication:** The registry's stable `next-auth` line remains 4.24.15 while newer Auth.js documentation may describe a later release channel. The authentication PR must choose a maintained stable integration compatible with Next.js 16 and document its session/security model.
- **shadcn/ui, React Hook Form, Zod, Recharts, and PDF tooling:** Add only in the PR that first uses each dependency, after checking current peer and runtime requirements.

## Upgrade policy

Dependencies are exact in `package.json` and reproducible through `package-lock.json`. Upgrades require a focused PR with official/bundled documentation review, changelog review, clean installation, lint, type checks, unit tests, browser tests where affected, and a production build.
