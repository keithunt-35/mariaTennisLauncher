# Tennis Tournament Management System

**Consolidated product brief:** Version 3.0  
**Project owner:** Tugume Keith  
**Business stakeholder:** Maria Nayiga  
**Project date:** 27 December 2026  
**Initial deployment:** Local development  
**Future deployment:** Cloud-hosted web application  
**Primary timezone:** Africa/Kampala  
**Primary currency:** UGX  
**Primary language:** English

## 1. Authority and precedence

This document consolidates the three briefs supplied by the project owner. The Ultimate Unified Product and Technical Specification, version 3.0, is authoritative. The Updated Master Implementation Brief, version 2.0, confirms overlapping business decisions and MVP priorities. The original master prompt supplies additional detail only where it does not conflict with versions 2.0 or 3.0.

Implementation must stop after each phase for stakeholder review. No application code, database, or infrastructure may be created before Phase 0 is approved.

## 2. Product vision

Build a professional tennis tournament management web application for local clubs, academies, and independent organizers. The system must manage the complete tournament lifecycle with real persisted data and tennis-specific business logic. It must not be a static prototype or generic CRUD application.

The product has three integrated experiences:

1. **Administration Portal:** tournaments, events, players, entries, draws, courts, schedules, results, standings, rankings, payments, publication, reports, and audit history.
2. **Player and Member Portal:** profile management, tournament entry, doubles partnerships, schedules, results, rankings, and notifications.
3. **Public Tournament Portal:** published tournaments, draws, Order of Play, results, standings, rankings, player profiles, announcements, documents, and shareable links.

All experiences use one centralized data store. Server-side authorization and publication rules determine what each audience can access.

## 3. Approved product decisions

- Anyone may register an account and create a player profile.
- Account activation, player-profile creation, event entry, and administrative entry acceptance are separate concepts.
- An accepted tournament entry is required before draw inclusion.
- Only authorized administrators and officials may enter official scores.
- Only approved results affect progression, standings, statistics, or cumulative rankings.
- Tournament standings and cumulative player rankings are separate calculations.
- Payments are recorded manually in the MVP. No payment gateway is required.
- UGX is the default currency. Multiple installments, waivers, refunds, and outstanding balances are supported.
- Payment status and entry status remain independent.
- One organization operates initially, but organization ownership and membership are part of the first data model.
- The architecture is a modular monolith, not microservices.
- PostgreSQL is required from the beginning.
- Tennis calculations live in independent, typed, unit-tested domain modules.
- The product runs locally before any cloud deployment is considered.

## 4. Users and roles

### Public visitor

May read published information, download public documents, share public links, and register. Public access is read-only.

### Registered member/player

May manage their own profile, request event entry, manage doubles invitations, withdraw where permitted, and view personal tournament information. A player cannot alter official draws or results.

### Tournament official/scorekeeper

Receives explicit, least-privilege permissions for assigned matches, score entry, result submission, interruptions, and exceptional outcomes. This role has no implicit player, draw, payment, or tournament administration rights.

### Tournament administrator

Manages tournaments, events, entries, draws, schedules, results, publication, payments, reports, officials, and audit-relevant corrections within an organization.

### Super/organization administrator

Manages organization settings, memberships, roles, ranking configurations, venues, courts, all tournaments, and audit logs. The MVP seeds one organization and one primary administrator.

## 5. Core domain scope

### Players and registration

Support public registration, password recovery, secure sessions, optional email verification, player profiles, manually created players without accounts, later account linking, duplicate detection, activation/deactivation, public privacy settings, guardian information for minors, and permanent player history.

### Tournaments and events

A tournament contains independent events. Events support singles, doubles, mixed doubles, custom categories, eligibility, capacity, entry fee, draw format, match format, seeding, qualification, standings, rankings, and publication settings. Draw format and scoring format are independent.

Tournament lifecycle: Draft, Entries Open, Entries Closed, Draw Preparation, Ready to Publish, In Progress, Completed, Cancelled, Archived.

### Entries and doubles

Entries use Pending, Accepted, Rejected, Waitlisted, and Withdrawn states. Singles entries represent one player. Doubles entries represent a confirmed two-player roster. Support invitations, acceptance/rejection, administrator confirmation, partner replacement before draw lock, eligibility validation, deadlines, waitlist promotion, and audited post-publication replacements.

### Draws

MVP draw formats are round robin and single elimination. Round robin uses the circle method and supports odd/even counts, rest rounds, multiple groups, manual/random/seeded allocation, fixtures, standings, and optional qualifying progression. Knockout supports next-power-of-two brackets, reproducible randomization, configured seed placement, fairly distributed byes, automatic approved-result progression, third-place playoffs when enabled, locking, versioned corrections, and print-ready visualization.

A bye is structural advancement, not a played match, and must not inflate match statistics.

### Scoring and results

Scoring follows the ITF Rules of Tennis as the foundation, with explicitly configured approved alternatives. Required presets include standard best-of-three tiebreak sets, best-of-three with a ten-point deciding match tiebreak, short sets, one standard set, one short set, pro sets, tiebreak-only formats, and no-ad scoring. Tiebreaks require the configured target and a two-point margin.

Support completed, walkover, retirement, default, disqualification, suspended, abandoned, postponed, and cancelled outcomes. Preserve partial scores for resumable interruptions. Result submission, approval, correction, publication, and dependent recalculation are audited.

### Standings and rankings

Round-robin standings use approved results and configurable tie-break policies. Unresolved ties are flagged for administrative resolution rather than decided arbitrarily.

Cumulative rankings support separate singles and doubles categories, seasons, configurable point tables, participation/match/finish points, category multipliers, expiry, best-results rules, history, and movement. Internally calculated rankings must never be described as official federation rankings.

### Courts and scheduling

Seed two default courts and allow 1–8 configurable courts. Scheduling supports court/date/time assignment, Not Before and Followed By semantics, operating hours, player and doubles conflicts, dependencies, estimated duration, rest periods, match-per-day limits, court closures, rescheduling, and explicit conflict overrides. Default minimum rest is 30 minutes and default maximum is three matches per player per day, both configurable.

### Payments

Record manual cash, bank transfer, mobile money, and other payments. Support expected amount, installments, allocations, references, receipt numbers, waivers, refunds, balance calculation, private financial reports, and immutable correction/reversal history.

### Publication and documents

Public information requires explicit publication. Private contact details, birth dates, guardian information, emergency contacts, administrative notes, unpublished resources, and financial records must never enter public responses or exports.

MVP output includes public links, browser printing, A4 PDF draws/schedules/results/standings, CSV exports, copy-link sharing, native sharing where available, and WhatsApp-compatible links. Excel export is desirable after core CSV output unless specifically approved into MVP.

## 6. MVP priorities

### P0: mandatory

- Authentication, public registration, password recovery, secure sessions, RBAC, and one organization.
- Player profiles, account linking, manual player management, privacy, and history.
- Tournament and event management, singles/doubles/mixed doubles, two default courts.
- Entry requests, administrative review, waitlists, withdrawals, and doubles partnerships.
- Manual UGX payment tracking with installments and balances.
- Round-robin and knockout generation, seeding, byes, locking, publishing, and tests.
- Configurable scoring, score validation, result submission/approval/correction, interruptions, and progression.
- Two-court scheduling, conflict detection, rest checks, rescheduling, and Order of Play.
- Tournament standings, final positions, cumulative rankings, and basic statistics.
- Public tournament pages, draws, schedules, results, standings, rankings, and privacy-safe player profiles.
- PDF, CSV, print layouts, and WhatsApp sharing.
- Automated unit, integration, security, and end-to-end tests.

### P1: immediate improvements

- Rich live match centre and live published score updates.
- Advanced scheduling optimization.
- Full weather/court interruption workflows beyond basic suspension and rescheduling.
- Automated email and WhatsApp Business notifications.
- Advanced analytics, reporting, ranking methods, draw customization, and tournament branding.

### P2: future expansion

- Multiple actively onboarded organizations, subscriptions, and tenant administration.
- Online payments and automated receipts.
- Federation or official ranking integrations.
- Native mobile applications, external APIs, scoreboard integrations, and point-by-point live scoring.
- Additional tournament formats and advanced seeding.

## 7. Preferred technical stack

- Next.js App Router, React, TypeScript.
- Tailwind CSS and shadcn/ui.
- Next.js Route Handlers and/or Server Actions with application services.
- PostgreSQL and Prisma.
- Auth.js.
- React Hook Form and Zod.
- Recharts.
- A maintained PDF library selected during implementation.
- Vitest and Playwright.
- Docker Compose and environment variables for local development.

Use current stable, mutually compatible versions after checking official documentation at implementation time.

## 8. Quality and security principles

- Server-side organization scoping and permission checks.
- Input validation at every trust boundary.
- Secure password/session handling and authentication rate limiting.
- CSRF and XSS protections appropriate to the selected session and rendering model.
- Secure file uploads and no secrets in source control.
- Database constraints, transactions, idempotency, optimistic concurrency, and audit logs for critical operations.
- Historical preservation through archival, immutable revisions, and controlled corrections.
- WCAG 2.2 AA target for core workflows.
- Responsive desktop, tablet, and mobile interfaces.
- No fabricated statistics, inert controls, placeholder functionality presented as complete, or invented tennis rules.

## 9. Local delivery

The completed local environment must include source code, Docker Compose PostgreSQL, environment example, migrations, seed scripts, demo accounts, 8–12 clearly identified demonstration players, one organization, one sample tournament, singles and doubles events, round-robin and knockout examples, and two courts.

The README must document installation, database setup, seeding, admin credentials, development commands, tests, backup/restore, and local verification. Demonstration data must be clearly marked and must never be confused with real records.

## 10. Acceptance scenario

The first release succeeds only when persisted data supports the full path from administrator login through tournament creation, event configuration, public player registration, entry acceptance, payment recording, round-robin and knockout generation, publication, conflict-checked two-court scheduling, public Order of Play, official score submission, result approval, standings or progression updates, statistics and ranking recalculation, public results, PDF/CSV output, WhatsApp sharing, interruption/resumption, completion, archival, and historical retrieval.

## 11. Delivery controls

- Work one approved phase at a time.
- Use short-lived branches and a pull request for each reviewable behavior or coherent feature slice.
- Push only reviewable, tested milestones. Do not push secrets, real personal data, or knowingly broken default-branch changes.
- Every handoff identifies branch, commit, tests, migrations, known issues, dependencies, and rollback considerations.
- Each phase report lists features, schema changes, files, tests, known issues, outstanding work, and exact local verification steps.
- Phase 0 approval is required before application code, database schema, project scaffolding, or infrastructure is created.
