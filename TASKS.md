# Implementation Plan

**Status:** Phase 0 specification prepared; awaiting approval  
**Rule:** No application code, database schema, project scaffolding, or infrastructure work before Gate 0 approval

## 1. Delivery rules

- Work in dependency order and complete one approved phase at a time.
- Deliver one coherent behavior or technical capability per pull request.
- Every PR links requirement IDs, states exclusions, includes tests, and updates status documentation.
- A phase is complete only when its requirements, tests, migrations, documentation, security review, and acceptance demonstration pass.
- Stop at each gate for stakeholder feedback. Do not begin the next phase automatically.
- Never combine broad refactoring with a feature behavior change.
- Migrations and the minimum code that uses them may share a PR when splitting would leave an invalid branch.

## 2. Definition of done for an implementation PR

- Acceptance criteria and requirement IDs are listed.
- Server authorization, validation, organization isolation, and audit impact are addressed.
- Relevant tests fail before the change where practical and pass after it.
- Formatting, linting, type checking, affected tests, and production build pass.
- Migration SQL is reviewed and rollback/recovery behavior is documented.
- Public/private field exposure is reviewed.
- UI changes include desktop/mobile evidence and accessible interaction checks.
- Documentation and `TASKS.md` status are accurate.
- The branch is pushed and the handoff gives branch, base, commit SHA, tests, known issues, dependencies, and suggested PR text.

## 3. Phase 0: specification and approval

### Completed in this proposal

- [x] **P0-001:** Inspect repository and Git state.
- [x] **P0-002:** Inspect local Node, package manager, Docker, PostgreSQL, Git, and GitHub CLI availability.
- [x] **P0-003:** Consolidate the supplied briefs into `PROJECT_BRIEF.md` with precedence rules.
- [x] **P0-004:** Create testable functional and non-functional requirements in `REQUIREMENTS.md`.
- [x] **P0-005:** Create modular architecture, domain, security, transaction, and database design in `DESIGN.md`.
- [x] **P0-006:** Include Mermaid system, architecture, ER, dependency, and lifecycle diagrams.
- [x] **P0-007:** Create phased implementation and PR plan in `TASKS.md`.
- [x] **P0-008:** Record defaults, conflicts, risks, and unresolved decisions in `ASSUMPTIONS.md`.

### Review work

- [ ] **P0-009:** Product owner reviews P0/P1/P2 scope and resolves the questions in `ASSUMPTIONS.md`.
- [ ] **P0-010:** Tournament operations stakeholder approves draw, score, standings, outcome, and scheduling policies.
- [ ] **P0-011:** Business stakeholder approves player privacy, minor/guardian, publication, and payment policies.
- [ ] **P0-012:** Technical review approves architecture, data ownership, security, local topology, and test strategy.
- [ ] **P0-013:** Record approval and accepted amendments in the specification PR and changelog/decision log.

### Gate 0 completion criteria

- Every blocking question is resolved or explicitly delegated to a documented configurable default.
- Role/permission, publication/privacy, lifecycle, scoring, standings, payment, and scheduling matrices have no unknown P0 cells.
- The four specification artifacts are approved and merged.
- No application implementation begins before this gate.

## 4. Phase 1: application foundation

**Depends on:** Gate 0

### Tasks

- [ ] **P1-001:** Verify current official compatibility for Node, Next.js, React, Prisma, Auth.js, Tailwind, shadcn/ui, Vitest, and Playwright; record pinned versions and ADR amendments.
- [x] **P1-002:** Scaffold Next.js App Router with TypeScript, formatting, linting, strict compiler settings, import boundaries, and test runners.
- [ ] **P1-003:** Add Docker Compose PostgreSQL, `.env.example`, local scripts, health checks, and safe `.gitignore`.
- [ ] **P1-004:** Establish module folders, shared kernel, application error model, logging/correlation IDs, and dependency-boundary checks.
- [ ] **P1-005:** Implement the initial Prisma schema/migration for users, Auth.js records, organizations, memberships, roles, permissions, settings, audit, outbox, and idempotency, plus the minimal tournament, event, category, stage, and rule-revision records required as parents for Phase 2 entries. Tournament administration remains Phase 3.
- [ ] **P1-006:** Complete tenant-isolation spike: composite tenant foreign keys and Prisma-compatible RLS decision with integration tests.
- [ ] **P1-007:** Implement public registration, login/logout, password recovery, optional verification, secure session handling, and authentication rate limiting.
- [ ] **P1-008:** Implement policy service, role seeding, protected layouts, active-organization resolution, and direct mutation authorization tests.
- [ ] **P1-009:** Build responsive public, member, and admin shells with navigation, error/loading/empty states, and accessible design tokens.
- [ ] **P1-010:** Seed one synthetic organization, primary admin, official, player account, and two default courts only after court schema lands in its owning phase or via a documented deferred seed.
- [ ] **P1-011:** Write README local setup, commands, credential setup, backup outline, and Phase 1 verification.

### Suggested PRs

1. `chore/scaffold-and-quality-tooling`
2. `chore/local-postgres-environment`
3. `feat/organization-identity-schema`
4. `feat/authentication-lifecycle`
5. `feat/rbac-and-tenant-authorization`
6. `feat/application-shells-and-navigation`
7. `docs/foundation-local-runbook`

### Completion criteria

A visitor can register and authenticate; seeded roles enforce server permissions; one organization is isolated; public/member/admin layouts render responsively; local setup starts from documented commands; full Phase 1 checks pass.

### Gate 1

Demonstrate registration, login, protected navigation, permission denial by direct request, and organization isolation. Stop for feedback.

## 5. Phase 2: players and entries

**Depends on:** Gate 1

### Tasks

- [ ] **P2-001:** Add player, club, privacy, guardian-consent, user-player-link, competitor, roster-revision, and roster-member schema.
- [ ] **P2-002:** Implement public profile completion and self-service profile editing with privacy controls.
- [ ] **P2-003:** Implement admin player create/search/filter/edit/activate/deactivate and duplicate review.
- [ ] **P2-004:** Implement secure claim/link workflow for offline profiles.
- [ ] **P2-005:** Add entry application, decision, accepted event entry, waitlist, and partner-invitation schema.
- [ ] **P2-006:** Implement singles entry request, eligibility validation port, deadline enforcement, withdrawal, and notifications.
- [ ] **P2-007:** Implement doubles team creation, invitations, acceptance/rejection, frozen rosters, administrator confirmation, and mixed eligibility.
- [ ] **P2-008:** Implement administrator acceptance/rejection/waitlist decisions and pre-lock eligible promotion.
- [ ] **P2-009:** Add audit, privacy, duplicate, tenant, and lifecycle integration tests.

Phase 1 task P1-005 supplies the approved minimal tournament/event parent records needed by entry persistence. Phase 2 does not execute Phase 3 work. Phase 3 completes the competition schema with venue, court, availability, settings, fee, and administration capabilities before the tournament-management gate.

### Suggested PRs

1. `feat/player-profile-schema-and-domain`
2. `feat/player-self-service-profile`
3. `feat/admin-player-management`
4. `feat/player-account-linking`
5. `feat/entry-application-lifecycle`
6. `feat/doubles-partnerships`
7. `feat/waitlist-and-entry-decisions`

### Completion criteria

Online and offline players coexist without duplicates; self-service profile privacy works; singles and doubles entry requests reach an administrator decision; only accepted entries become draw-eligible; tests pass.

### Gate 2

Demonstrate Workflow A and doubles invitation/acceptance. Stop for feedback.

## 6. Phase 3: tournaments, events, courts, and payments

**Depends on:** Foundation; competition schema portions precede entry persistence

### Tasks

- [ ] **P3-001:** Add venues, courts, tournaments, tournament courts, availability, categories, events, stages, settings, and rule-revision schema.
- [ ] **P3-002:** Implement tournament lifecycle service, validated transitions, archive/cancel behavior, and audit.
- [ ] **P3-003:** Implement tournament/event administration with independent draw and scoring configurations.
- [ ] **P3-004:** Implement event eligibility, capacity, registration windows, fee configuration, and publication settings.
- [ ] **P3-005:** Implement court configuration for 1–8 courts and seed Court 1/Court 2.
- [ ] **P3-006:** Add invoice, lines, payment, allocation, waiver, reversal, and receipt schema.
- [ ] **P3-007:** Implement manual payment installments, balance/status calculation, correction/reversal, private reports, and printable record.
- [ ] **P3-008:** Add transaction, concurrency, tenant, permission, and financial privacy tests.
- [ ] **P3-009:** Seed the approved synthetic sample tournament, events, players, entries, and fees where their modules exist.

### Suggested PRs

1. `feat/tournament-event-schema`
2. `feat/tournament-lifecycle`
3. `feat/event-rules-and-eligibility`
4. `feat/court-configuration`
5. `feat/manual-payment-ledger`
6. `feat/payment-receipts-and-reports`
7. `chore/development-seed-data`

### Completion criteria

An administrator creates the acceptance-scenario tournament, configures events/rules/two courts, opens entries, reviews accepted entries, and records installments with correct balances. No financial data is public.

### Gate 3

Demonstrate the tournament/event/court/payment portion of Workflow B and Workflow F. Stop for feedback.

## 7. Phase 4: draw engine and visualization

**Depends on:** Accepted event entries and frozen rule revisions

### Tasks

- [ ] **P4-001:** Implement pure seeded PRNG and canonical input/output hashing.
- [ ] **P4-002:** Implement round-robin circle method, rests, rounds, group allocation, and duplicate/self-match invariants.
- [ ] **P4-003:** Implement knockout bracket sizing, seed templates, bye distribution, progression graph, optional third-place node, and acyclicity checks.
- [ ] **P4-004:** Add property/golden tests for 4, 5, 8, 13, 16, 32 entries, multiple groups, seeds, byes, and reproducibility.
- [ ] **P4-005:** Add draw/version/input/group/round/node/slot/edge/edit persistence and constraints.
- [ ] **P4-006:** Implement generate/review/edit/supersede/publish/lock use cases with audit and authorization.
- [ ] **P4-007:** Materialize contest matches while ensuring BYE nodes create no match.
- [ ] **P4-008:** Build admin round-robin and knockout review screens.
- [ ] **P4-009:** Build responsive/print-ready group tables, fixture lists, horizontal bracket, and mobile bracket representation.
- [ ] **P4-010:** Add integration and Playwright tests for generation, lock, publication privacy, and controlled replacement.

### Suggested PRs

1. `feat/round-robin-engine`
2. `feat/knockout-engine`
3. `feat/draw-persistence-and-versioning`
4. `feat/draw-generation-workflow`
5. `feat/round-robin-visualization`
6. `feat/knockout-bracket-visualization`

### Completion criteria

All required draw tests pass, byes are not matches, random draws are reproducible, locked draws cannot be edited in place, and public visibility follows publication state.

### Gate 4

Demonstrate 5-player round robin and 13-entry seeded knockout from persisted accepted entries. Stop for feedback.

## 8. Phase 5: scoring, results, progression, and standings

**Depends on:** Draws and matches

### Tasks

- [ ] **P5-001:** Implement point/game, tiebreak, set, match, exceptional-outcome, and score-format domain types.
- [ ] **P5-002:** Implement all P0 scoring presets and structured validation with required unit tests.
- [ ] **P5-003:** Add result-revision, set-score, tiebreak-score, approval, and effect persistence.
- [ ] **P5-004:** Implement mobile-first result entry, submission, approval, dispute, suspension/resume, and correction workflows.
- [ ] **P5-005:** Implement atomic knockout advancement and downstream correction-impact analysis/reset plan.
- [ ] **P5-006:** Implement configurable round-robin standings, explanation trail, qualification, and unresolved-tie review.
- [ ] **P5-007:** Implement official statistics projection from current approved revisions.
- [ ] **P5-008:** Add permission, transaction, concurrency, correction, and public-result tests.

### Suggested PRs

1. `feat/tennis-scoring-engine`
2. `feat/result-revision-schema`
3. `feat/official-result-workflow`
4. `feat/knockout-progression`
5. `feat/round-robin-standings`
6. `feat/result-correction-impact`
7. `feat/mobile-score-entry`

### Completion criteria

Required valid/invalid score cases pass; officials submit but cannot over-approve; approved results progress or recalculate once; corrections preserve history and protect downstream play; suspended scores resume.

### Gate 5

Demonstrate Workflow C, Workflow D through standings/progression, and Workflow G. Stop for feedback.

## 9. Phase 6: scheduling and Order of Play

**Depends on:** Materialized matches and courts

### Tasks

- [ ] **P6-001:** Add schedule revisions, court reservations, player reservations, overrides, priorities, notes, and actual times.
- [ ] **P6-002:** Implement PostgreSQL time-range exclusion constraints and participant expansion for doubles.
- [ ] **P6-003:** Implement conflict engine for court/player overlap, availability, rest, daily limits, dependencies, duration, and operating hours.
- [ ] **P6-004:** Implement deterministic earliest-valid-slot scheduler with unscheduled-reason reporting.
- [ ] **P6-005:** Implement manual assignment/rescheduling/postponement and permissioned warning override.
- [ ] **P6-006:** Build daily, weekly, court, calendar/list, and Order of Play screens; add drag-and-drop only after form workflow is verified.
- [ ] **P6-007:** Implement publication revision and last-updated timestamp for Order of Play.
- [ ] **P6-008:** Add required 2/3/4-court, doubles/mixed, rest, closure, dependency, concurrency, and rescheduling tests.

### Suggested PRs

1. `feat/schedule-reservation-schema`
2. `feat/scheduling-conflict-engine`
3. `feat/assisted-match-scheduler`
4. `feat/manual-scheduling-workflow`
5. `feat/order-of-play-views`
6. `feat/schedule-publication`

### Completion criteria

The two-court acceptance schedule cannot contain physical conflicts; policy warnings are clear; rescheduling is audited; the Order of Play is publishable and usable on mobile/print.

### Gate 6

Demonstrate scheduling conflicts across singles/doubles, rest enforcement, postponement, and publication. Stop for feedback.

## 10. Phase 7: public portal and notifications

**Depends on:** Publication-safe source features

### Tasks

- [ ] **P7-001:** Implement explicit publication revisions and privacy-safe projections.
- [ ] **P7-002:** Build public home and tournament overview/event pages.
- [ ] **P7-003:** Publish responsive draws, schedules, results, standings, and privacy-safe player profiles.
- [ ] **P7-004:** Add filters and polling endpoints with cache invalidation based on publication revision.
- [ ] **P7-005:** Implement internal notification records, recipient centre, read state, and core event producers.
- [ ] **P7-006:** Add metadata, canonical URLs, not-found behavior for unpublished resources, and public field-leak tests.
- [ ] **P7-007:** Complete mobile/public accessibility and performance checks.

### Suggested PRs

1. `feat/publication-projection-model`
2. `feat/public-tournament-pages`
3. `feat/public-draws-and-schedules`
4. `feat/public-results-and-standings`
5. `feat/public-player-profiles`
6. `feat/public-polling-and-filters`
7. `feat/internal-notification-centre`

### Completion criteria

Workflow E works without authentication, unpublished/private data cannot be obtained directly, and newly published revisions appear through polling without a full reload.

### Gate 7

Run public/private separation tests and stakeholder mobile review. Stop for feedback.

## 11. Phase 8: cumulative rankings and player history

**Depends on:** Approved results, final positions, publication model

### Tasks

- [ ] **P8-001:** Add ranking schemes/rule revisions, periods/seasons, runs, awards, rows, and history.
- [ ] **P8-002:** Implement participation, victory, finish, multiplier, expiry, and best-results rules.
- [ ] **P8-003:** Implement separate singles/doubles credit and category filters.
- [ ] **P8-004:** Implement deterministic recalculation, result-correction replacement runs, ties, and movement.
- [ ] **P8-005:** Build administrator configuration/review and public ranking pages.
- [ ] **P8-006:** Build player history/statistics views with privacy-safe public variants.
- [ ] **P8-007:** Add multiple-tournament, season, expiry, correction, doubles, and traceability tests.

### Suggested PRs

1. `feat/ranking-schema-and-rules`
2. `feat/ranking-calculation-engine`
3. `feat/ranking-recalculation-and-history`
4. `feat/ranking-administration`
5. `feat/public-rankings`
6. `feat/player-history-and-statistics`

### Completion criteria

Every point is traceable; corrections and expiry create correct replacement runs; public labels do not imply federation status; player histories remain accurate.

### Gate 8

Demonstrate Workflow D ranking update and corrected-result recalculation across multiple synthetic tournaments. Stop for feedback.

## 12. Phase 9: documents, exports, and sharing

**Depends on:** Stable public and administrative projections

### Tasks

- [ ] **P9-001:** Select and document the maintained PDF library after representative bracket pagination spike.
- [ ] **P9-002:** Implement reusable branded A4 document shell and access-controlled storage/delivery.
- [ ] **P9-003:** Implement PDF draws/group fixtures/brackets.
- [ ] **P9-004:** Implement PDF Order of Play, results, standings, rankings, summaries, and private payment reports.
- [ ] **P9-005:** Implement stable UTF-8 CSV exports and spreadsheet-injection protection.
- [ ] **P9-006:** Implement browser print layouts, copy link, email link, Web Share API fallback, and WhatsApp-compatible URLs.
- [ ] **P9-007:** Add permission, privacy, content, pagination, Unicode, escaping, and mobile sharing tests.

### Suggested PRs

1. `spike/pdf-bracket-layout`
2. `feat/pdf-document-foundation`
3. `feat/draw-pdf-exports`
4. `feat/schedule-result-ranking-pdfs`
5. `feat/csv-exports`
6. `feat/print-and-share-actions`

### Completion criteria

Acceptance documents are readable, accurate, privacy-safe, and share exact published resources. CSV handles hostile spreadsheet-leading characters safely.

### Gate 9

Demonstrate PDF/CSV/print/WhatsApp portions of Workflow E. Stop for feedback.

## 13. Phase 10: hardening and MVP acceptance

**Depends on:** All P0 feature gates

### Tasks

- [ ] **P10-001:** Complete full requirement-to-test traceability matrix.
- [ ] **P10-002:** Run full unit, integration, Playwright, security, accessibility, performance, and production-build suites.
- [ ] **P10-003:** Threat-model authentication, tenant boundaries, public projections, uploads, exports, result approval, scheduling, and finance.
- [ ] **P10-004:** Verify backup and restore on a clean local environment.
- [ ] **P10-005:** Verify migration from empty database and seed idempotency.
- [ ] **P10-006:** Run the 30-step final acceptance scenario with persisted records.
- [ ] **P10-007:** Conduct tournament-director and courtside-official mobile UAT.
- [ ] **P10-008:** Fix acceptance blockers only; defer unrelated improvements.
- [ ] **P10-009:** Finalize README, DATABASE, TESTING, CHANGELOG, operator runbook, known issues, and release notes.
- [ ] **P10-010:** Tag the approved local MVP release.

### Suggested PRs

1. `test/security-and-tenant-hardening`
2. `test/accessibility-and-performance`
3. `docs/backup-restore-and-operations`
4. `test/final-acceptance-workflows`
5. `fix/mvp-acceptance-blockers` as focused PRs
6. `docs/mvp-release`

### MVP completion criteria

All P0 requirements are verified, no critical/high security findings remain, backup/restore works, the persisted final scenario passes, stakeholders approve UAT, and known limitations are documented.

## 14. Post-MVP backlog

- **P1:** Rich live match centre, advanced scheduling optimization, drag-and-drop polish, full weather/court disruption board, automated email/WhatsApp Business, analytics, advanced reports, Excel, branding, and advanced ranking/draw options.
- **P2:** Multi-organization onboarding/subscriptions, online payments, native apps, federation integrations, official rankings, point-by-point scoring, scoreboards, external APIs, and new tournament formats.

Each post-MVP item requires a requirements amendment, design impact review, threat analysis, tests, and its own PR plan.

## 15. Git and handoff workflow

The repository currently has GitHub remote `origin`. GitHub CLI is not installed, so branches can be pushed with Git and PRs opened through GitHub’s web compare interface unless CLI/API tooling is approved later.

### Branches

- `main` remains protected and releasable.
- Use `spec/*`, `feat/*`, `fix/*`, `test/*`, `docs/*`, `chore/*`, or `spike/*` short-lived branches.
- Branch from updated `main`; avoid long-lived phase branches.
- Use stacked PRs only when a child cannot be reviewed independently, and state the parent commit/PR.

### Push cadence

Push after a compiling/reviewable slice, after tests, after review fixes, before handoff, and at the end of a work session. Do not push secrets, real personal data, generated files excluded by policy, or broken default-branch changes.

### Handoff template

```text
Repository:
Branch / base:
Commit SHA:
Requirement IDs:
Implemented:
Explicitly excluded:
Database/migration impact:
Security/privacy impact:
Tests run and results:
Known issues/skips:
Dependencies:
Rollback/recovery notes:
Suggested PR title:
Suggested reviewers:
```

### PR approval rules

At minimum, domain-heavy PRs require tournament-rule review; schema/security PRs require technical/security review; payment/privacy PRs require business/privacy review; UI PRs require accessibility and mobile evidence. No agent should merge its own change without the owner’s configured review policy.
