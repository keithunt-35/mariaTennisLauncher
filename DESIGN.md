# Technical Design

**Status:** Proposed for review  
**Architecture:** Local-first modular monolith  
**Implementation gate:** No code, schema, or infrastructure before approval

## 1. Design goals

1. Keep tennis rules independent from React, Next.js, Auth.js, Prisma, and PostgreSQL.
2. Preserve atomic consistency for result approval, draw progression, standings, rankings, scheduling, and payments.
3. Enforce organization isolation and permissions on the server and in relational constraints.
4. Preserve historical truth through immutable rule, draw, roster, result, ranking, and publication revisions.
5. Run the complete MVP on one developer machine without paid services.
6. Keep module boundaries clear without incurring microservice operational cost.

## 2. Architectural decisions

| ID | Decision | Reason | Consequence |
|---|---|---|---|
| ADR-001 | Use a modular monolith. | Core operations share transactions and evolve together. | One repository and deployable application, with enforceable internal module boundaries. |
| ADR-002 | Use PostgreSQL from the first migration. | Exclusion constraints, transactions, relational integrity, and reporting fit the domain. | Local Docker PostgreSQL is required; SQLite is not a supported substitute. |
| ADR-003 | Use Next.js App Router with Node.js runtime. | Matches the approved stack and Prisma/Auth.js support. | Database-dependent routes do not use Edge runtime. |
| ADR-004 | Use Prisma for ordinary persistence and reviewed SQL migrations for database features Prisma cannot express. | Preserves typed access without abandoning PostgreSQL constraints. | Migration review includes generated SQL and hand-written constraint SQL. |
| ADR-005 | Treat draw, score, standings, ranking, and scheduling calculations as pure domain engines. | Correctness and testability are critical. | Engines receive typed values and return decisions/errors without database calls. |
| ADR-006 | Version rules and official artifacts. | Historical events must remain reproducible after configuration changes. | Published/used revisions become immutable. |
| ADR-007 | Use application authorization plus tenant-carrying foreign keys; evaluate PostgreSQL RLS in the first schema spike. | Defense in depth is needed, but Prisma connection pooling must be handled safely. | RLS is enabled only with transaction-local tenant context and integration tests; it cannot replace application checks. |
| ADR-008 | Use a transactional outbox for deferred recalculation/notifications/exports. | Critical writes and follow-up work must not diverge. | An optional worker command runs from the same codebase; local deployment may run it as a Compose service. |
| ADR-009 | Use explicit public projections/publication revisions. | Public pages must not leak draft or private data. | Public queries never serialize broad administrative models. |
| ADR-010 | Represent UGX as integer minor units plus ISO currency. | Avoid floating-point errors and allow future currencies. | For UGX, one stored minor unit equals one shilling unless currency metadata changes. |
| ADR-011 | Use short-lived branches and one behavior per PR. | Supports review, rollback, and safe agent handoff. | Phase work will be delivered through multiple PRs, not one phase-sized code dump. |

Final library versions and the PDF library will be selected during Phase 1 after checking current official compatibility documentation.

## 3. System context

```mermaid
flowchart LR
    Public[Public visitor]
    Player[Registered player]
    Official[Tournament official]
    Admin[Tournament administrator]

    App[Tennis Tournament Platform]
    DB[(PostgreSQL)]
    Files[(Local file storage abstraction)]
    Mail[Optional development mail sink]

    Public -->|published read-only pages| App
    Player -->|profile, entries, invitations| App
    Official -->|assigned matches and results| App
    Admin -->|tournament operations| App
    App --> DB
    App --> Files
    App -. optional local email .-> Mail
```

External email, WhatsApp Business, payment gateways, weather APIs, federation systems, and cloud storage are outside the MVP. WhatsApp sharing uses public URLs and device/browser share behavior.

## 4. Runtime architecture

```mermaid
flowchart TB
    Browser[Browser]

    subgraph Runtime[Next.js modular monolith, Node.js]
        RSC[Server Components]
        Client[Focused Client Components]
        Actions[Server Actions]
        Routes[Route Handlers]
        AppLayer[Application use cases]
        Domain[Pure domain modules]
        Repos[Repository adapters]
        Pub[Public projection queries]
    end

    DB[(PostgreSQL)]
    Storage[(File storage adapter)]
    Worker[Same-codebase outbox worker]

    Browser --> RSC
    Browser --> Client
    Client --> Actions
    Client --> Routes
    RSC --> AppLayer
    Actions --> AppLayer
    Routes --> AppLayer
    AppLayer --> Domain
    AppLayer --> Repos
    RSC --> Pub
    Repos --> DB
    Pub --> DB
    AppLayer --> Storage
    DB --> Worker
    Worker --> AppLayer
```

### Request path

1. A Server Component, Server Action, or Route Handler parses the request.
2. The authentication adapter resolves the user/session.
3. The organization context resolves and validates active membership.
4. Zod validates untrusted input.
5. The policy service checks permission, resource scope, and lifecycle state.
6. The application use case loads aggregates through module-owned repositories.
7. Pure domain logic returns state changes or structured errors.
8. The use case persists changes, audit data, and outbox events in one transaction.
9. The response maps only approved fields to a view model.

Client Components handle interaction that needs browser state: forms, calendars, drag-and-drop enhancements, score-entry controls, dialogs, toasts, and optimistic display. They do not own authoritative business rules.

## 5. Module boundaries

```mermaid
flowchart LR
    IAM[Identity] --> ORG[Organizations]
    ORG --> PEOPLE[Players and Clubs]
    ORG --> COMP[Tournaments and Events]
    PEOPLE --> ENTRY[Entries and Teams]
    COMP --> ENTRY
    ENTRY --> BILL[Payments]
    ENTRY --> DRAW[Draws]
    COMP --> DRAW
    DRAW --> MATCH[Matches and Results]
    COMP --> MATCH
    MATCH --> STAND[Standings]
    MATCH --> SCHED[Scheduling]
    PEOPLE --> SCHED
    MATCH --> RANK[Rankings and Statistics]

    ENTRY -. safe projection .-> PUB[Publication]
    DRAW -. safe projection .-> PUB
    MATCH -. safe projection .-> PUB
    SCHED -. safe projection .-> PUB
    STAND -. safe projection .-> PUB
    RANK -. safe projection .-> PUB
```

| Module | Owns |
|---|---|
| Identity | Auth.js users, accounts, sessions, authenticators, recovery/verification tokens |
| Organizations | Organizations, settings, memberships, roles, permissions, grants |
| Players | Player profiles, clubs, privacy, account links, guardian consents |
| Competitions | Tournaments, events, categories, venues, courts, availability, rule revisions |
| Entries | Entry applications, decisions, competitors/teams, roster revisions, partner invitations, waitlists |
| Payments | Invoices, lines, payments, allocations, waivers, reversals, receipts |
| Draws | Draw definitions, groups, frozen inputs, versions, nodes/slots/edges, edits, locks |
| Matches | Match identity, participants, score/result revisions, approvals, progression effects |
| Standings | Standing rule revisions, calculation runs, rows, tie review decisions |
| Scheduling | Assignments, court reservations, participant reservations, conflict/override records |
| Rankings | Schemes, rule revisions, calculation runs, awards, rows, history, statistics |
| Publication | Publication revisions, public projections, announcements, documents, share metadata |
| Notifications | Internal notifications, recipients, read state, outbox delivery state |
| Audit/Platform | Append-only audits, outbox, inbox/idempotency, jobs, system settings |

### Dependency rules

- Domain code imports no framework, ORM, UI, or infrastructure code.
- A module may consume another module’s public contract or application port, not its Prisma repository internals.
- Cross-module writes use an application command or domain event.
- Synchronous transactions are reserved for invariants that must be immediately consistent.
- Deferred consumers are idempotent and record consumed event IDs.
- The shared kernel is small: opaque IDs, `Money`, UTC instant, date range, pagination, result/error types, and event metadata.

## 6. Source layout proposed for Phase 1

```text
src/
  app/                    Next.js routes and layouts
    (public)/
    (auth)/
    (member)/
    (admin)/
    api/
  modules/
    <module>/
      domain/             Pure entities, value objects, policies, engines
      application/        Commands, queries, ports, DTOs
      infrastructure/     Prisma repositories, adapters
      presentation/       Server actions, schemas, view-model mapping
  components/             Shared presentation components only
  lib/                    Small platform utilities
  test/                   Shared test builders and integration harness
prisma/
  schema.prisma
  migrations/
  seed/
tests/
  e2e/
  fixtures/
docs/
```

A repository may choose `packages/domain-*` later only if module isolation cannot be maintained in one application package. It is not required for MVP.

## 7. Domain model

### Identity, organizations, players, and competitions

```mermaid
erDiagram
    USER ||--o{ AUTH_ACCOUNT : has
    USER ||--o{ AUTH_SESSION : has
    USER ||--o{ ORGANIZATION_MEMBERSHIP : joins
    ORGANIZATION ||--o{ ORGANIZATION_MEMBERSHIP : contains
    ORGANIZATION_MEMBERSHIP ||--o{ MEMBERSHIP_ROLE : receives
    ROLE ||--o{ MEMBERSHIP_ROLE : assigned
    ROLE ||--o{ ROLE_PERMISSION : grants
    PERMISSION ||--o{ ROLE_PERMISSION : includes

    ORGANIZATION ||--o{ PLAYER_PROFILE : owns
    USER ||--o{ USER_PLAYER_LINK : links
    PLAYER_PROFILE ||--o{ USER_PLAYER_LINK : claimed_by
    ORGANIZATION ||--o{ CLUB : owns
    CLUB ||--o{ PLAYER_PROFILE : includes
    PLAYER_PROFILE ||--o{ GUARDIAN_CONSENT : protected_by

    ORGANIZATION ||--o{ TOURNAMENT : owns
    TOURNAMENT ||--o{ EVENT : contains
    TOURNAMENT ||--o{ TOURNAMENT_VENUE : uses
    VENUE ||--o{ TOURNAMENT_VENUE : selected
    VENUE ||--o{ COURT : contains
    TOURNAMENT ||--o{ TOURNAMENT_COURT : configures
    COURT ||--o{ TOURNAMENT_COURT : assigned
    TOURNAMENT_COURT ||--o{ COURT_AVAILABILITY : has
    EVENT_CATEGORY ||--o{ EVENT : classifies
    EVENT ||--o{ EVENT_RULE_BINDING : governed_by
    RULE_REVISION ||--o{ EVENT_RULE_BINDING : binds
```

`USER` is global login identity. `PLAYER_PROFILE` is organization-scoped and can exist without a user. `USER_PLAYER_LINK` supports a reviewed claim/link lifecycle. Shared players across organizations are deliberately not assumed in MVP because that would couple private identity and tenant policy.

### Entries, teams, and payments

```mermaid
erDiagram
    EVENT ||--o{ ENTRY_APPLICATION : receives
    PLAYER_PROFILE ||--o{ COMPETITOR : represents
    COMPETITOR ||--o{ ROSTER_REVISION : versions
    ROSTER_REVISION ||--|{ ROSTER_MEMBER : contains
    PLAYER_PROFILE ||--o{ ROSTER_MEMBER : joins
    COMPETITOR ||--o{ ENTRY_APPLICATION : submits
    ENTRY_APPLICATION ||--o| EVENT_ENTRY : accepted_as
    ROSTER_REVISION ||--o{ EVENT_ENTRY : frozen_for
    EVENT ||--o{ EVENT_ENTRY : includes
    ENTRY_APPLICATION ||--o{ ENTRY_DECISION : reviewed_by
    ENTRY_APPLICATION ||--o{ PARTNER_INVITATION : coordinates

    ENTRY_APPLICATION ||--o{ INVOICE : billed_by
    INVOICE ||--|{ INVOICE_LINE : contains
    PAYMENT ||--o{ PAYMENT_ALLOCATION : allocated
    INVOICE ||--o{ PAYMENT_ALLOCATION : receives
    PAYMENT ||--o{ PAYMENT_REVERSAL : corrected_by
```

`COMPETITOR.kind` is INDIVIDUAL or TEAM. An individual competitor has one-member roster revisions; a doubles competitor has exactly two. `EVENT_ENTRY` freezes the accepted roster revision, so later partnership changes cannot rewrite historical entries.

### Draws, matches, and results

```mermaid
erDiagram
    EVENT ||--o{ STAGE : contains
    STAGE ||--o{ DRAW : structures
    DRAW ||--o{ DRAW_VERSION : versions
    DRAW_VERSION ||--o{ DRAW_INPUT : freezes
    EVENT_ENTRY ||--o{ DRAW_INPUT : included
    DRAW_VERSION ||--o{ DRAW_GROUP : contains
    DRAW_VERSION ||--o{ DRAW_ROUND : contains
    DRAW_ROUND ||--o{ DRAW_NODE : contains
    DRAW_NODE ||--|{ DRAW_SLOT : has
    DRAW_NODE ||--o{ DRAW_EDGE : feeds
    DRAW_VERSION ||--o{ DRAW_EDIT : audits

    DRAW_NODE ||--o| MATCH : materializes
    MATCH ||--|{ MATCH_SIDE : has
    EVENT_ENTRY ||--o{ MATCH_SIDE : represented
    MATCH ||--o{ RESULT_REVISION : revisions
    RESULT_REVISION ||--o{ SET_SCORE : contains
    SET_SCORE ||--o| TIEBREAK_SCORE : records
    RESULT_REVISION ||--o{ RESULT_APPROVAL : reviewed
    RESULT_REVISION ||--o{ RESULT_EFFECT : causes
```

A draw node kind is CONTEST or BYE. A BYE has no `MATCH`. A contest may materialize one match. A draw slot has exactly one source: direct draw input, winner of node, loser of node, group qualifier, or empty/bye. The generator validates acyclicity and stores a canonical output hash.

`RESULT_REVISION` stores outcome, winner side, partial/completed state, reason, submitter, and rule revision. Set and tiebreak scores remain structured. Approval points `MATCH.currentApprovedResultId` to an immutable revision.

### Scheduling, standings, rankings, and publication

```mermaid
erDiagram
    MATCH ||--o{ SCHEDULE_REVISION : scheduled_as
    SCHEDULE_REVISION ||--o{ COURT_RESERVATION : reserves
    TOURNAMENT_COURT ||--o{ COURT_RESERVATION : occupied
    SCHEDULE_REVISION ||--o{ PARTICIPANT_RESERVATION : blocks
    PLAYER_PROFILE ||--o{ PARTICIPANT_RESERVATION : occupied
    SCHEDULE_REVISION ||--o{ SCHEDULE_OVERRIDE : explains

    STAGE ||--o{ STANDINGS_RUN : calculates
    STANDINGS_RUN ||--o{ STANDINGS_INPUT : uses
    RESULT_REVISION ||--o{ STANDINGS_INPUT : included
    STANDINGS_RUN ||--o{ STANDING_ROW : produces
    EVENT_ENTRY ||--o{ STANDING_ROW : ranked
    STANDING_ROW ||--o| TIE_REVIEW : may_require

    RANKING_SCHEME ||--o{ RANKING_RULE_REVISION : versions
    RANKING_RULE_REVISION ||--o{ RANKING_RUN : calculates
    RANKING_RUN ||--o{ RANKING_AWARD : produces
    PLAYER_PROFILE ||--o{ RANKING_AWARD : earns
    RANKING_RUN ||--o{ RANKING_ROW : produces
    PLAYER_PROFILE ||--o{ RANKING_ROW : ranked

    ORGANIZATION ||--o{ PUBLICATION : owns
    PUBLICATION ||--o{ PUBLICATION_REVISION : versions
    PUBLICATION_REVISION ||--o{ DOCUMENT : renders
    USER ||--o{ NOTIFICATION : receives
    ORGANIZATION ||--o{ AUDIT_LOG : records
    ORGANIZATION ||--o{ OUTBOX_EVENT : emits
```

Participant reservations are expanded to individual players, including both doubles partners. PostgreSQL range exclusion constraints prevent overlap for active court and participant reservations. Application checks add rest periods, daily limits, availability, dependencies, and explanatory conflict messages.

## 8. Key relational constraints and indexes

### Tenant integrity

- Every organization-owned table has `organization_id NOT NULL`.
- Use `UNIQUE (organization_id, id)` and organization-carrying composite foreign keys for tenant-owned relationships.
- Index every foreign-key referencing column and common `(organization_id, status, date)` access path.
- Use `ON DELETE RESTRICT` for historical roots and cascade only true owned details that have no independent history.
- If RLS is approved after the Phase 1 spike, force it for the application database role and set tenant context transaction-locally.

### Identity and player constraints

- Login email uniqueness follows the approved global-user policy; normalized email is stored separately.
- Only one active membership per `(organization_id, user_id)`.
- Only one accepted user-player link per organization and profile.
- Partial indexes support active memberships, links, and players without erasing revoked history.

### Entry and team constraints

- One active accepted entry per `(event_id, competitor_id)`.
- Roster members are unique within a roster revision.
- Accepted doubles entries require exactly two eligible roster members, enforced by transaction/service plus deferred database validation where practical.
- Event, entry, competitor, roster, and players must share organization.

### Draw and match constraints

- Unique `(draw_id, version_number)` and `(draw_version_id, round_number, position_number)`.
- At most one current/published draw version per draw through a partial unique index.
- Exactly one source kind on every draw slot through a check constraint.
- BYE nodes cannot reference matches.
- One match per contest node in a draw version.
- Unique `(match_id, revision_number)` and `(result_revision_id, set_number)`.
- A winner side must belong to the same match.
- Published draw and approved result revisions are immutable to ordinary update paths.

### Scheduling constraints

- `ends_at > starts_at` for fixed-time reservations.
- GiST exclusion constraints prevent overlapping active time ranges for the same tournament court or player.
- One current schedule revision per match.
- Followed By sequences are acyclic and reference the same court/day unless policy allows otherwise.

### Payments

- Amounts are non-negative integer units with an ISO currency.
- Posted payment and allocation rows are immutable.
- Allocation currency matches invoice/payment currency.
- Allocations cannot exceed available unreversed payment amount or invoice balance, enforced transactionally with row locking.
- Reversal total cannot exceed posted amount.

### Calculation runs

- Inputs reference exact approved result revisions.
- A scope has at most one current completed standings/ranking run.
- Rows are unique per run and competitor/entry.
- Calculation version, rule revision, input hash, and output hash are retained.

## 9. Lifecycle design

### Tournament

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> EntriesOpen
    EntriesOpen --> EntriesClosed
    EntriesClosed --> DrawPreparation
    DrawPreparation --> ReadyToPublish
    ReadyToPublish --> InProgress
    InProgress --> Completed
    Completed --> Archived
    Draft --> Cancelled
    EntriesOpen --> Cancelled
    EntriesClosed --> Cancelled
    DrawPreparation --> Cancelled
    ReadyToPublish --> Cancelled
    InProgress --> Cancelled: exceptional authority
```

Reopening an earlier state is a permissioned, audited exception with impact validation, not a normal backward transition.

### Result

```mermaid
stateDiagram-v2
    [*] --> InProgress
    InProgress --> Submitted
    InProgress --> Suspended
    Suspended --> InProgress
    Submitted --> Approved
    Submitted --> Disputed
    Disputed --> Submitted
    Approved --> Published
    Approved --> Corrected: replacement revision
    Published --> Corrected: replacement revision
    Corrected --> Submitted
```

The immutable original revision remains. “Corrected” denotes supersession, not mutation.

### Draw

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Generated
    Generated --> Reviewed
    Reviewed --> Published
    Published --> Locked
    Generated --> Superseded
    Reviewed --> Superseded
    Locked --> Superseded: authorized replacement version
```

## 10. Core engine designs

### Draw engine

**Input:** immutable entry IDs/rosters, seeds, groups, allocation method, random seed, algorithm version, optional third-place rule.  
**Output:** canonical rounds/nodes/slots/edges plus warnings and hash.

Round robin uses circle rotation. A sentinel represents a rest when group size is odd and is removed from fixture output. Duplicate detection uses a canonical unordered pair key.

Knockout computes `2^ceil(log2(n))`, uses configured seed-position templates, selects bye positions according to the bye policy, randomizes remaining entries with a seeded PRNG, and builds a directed acyclic progression graph. Bye nodes resolve entrants structurally and never materialize a match.

### Scoring engine

The scoring engine consumes a frozen `ScoringRule` and structured `ScoreInput`. It validates each set independently, then validates match-level set count and winner. It returns:

- normalized set/tiebreak representation;
- valid partial, complete, or invalid state;
- winner when determinable;
- field/path-specific errors;
- statistics contributions under the outcome policy.

Point-level Love/15/30/40/deuce logic is tested as a state machine. MVP official result entry may begin at set score level, while retaining the game-scoring model for rule correctness and future live scoring.

### Standings engine

The engine builds metrics only from approved inputs and applies a versioned ordered tie-break policy. It forms tied cohorts, applies cohort-aware head-to-head criteria, recalculates subsets only where the published rule allows, and emits `requiresReview` rather than random order if still tied. It records an explanation trail for each position.

### Scheduling engine

The engine separates hard constraints from policy warnings.

Hard constraints: court overlap, participant overlap, closed/unavailable court, time outside operating window, unresolved dependency for confirmed assignment, and invalid time range.

Configurable policy constraints: rest interval, maximum matches per day, player availability, event priority, estimated duration, and provisional dependency scheduling. Intentional permitted overrides require permission and reason; hard physical overlaps cannot be overridden.

Automatic scheduling uses a deterministic greedy strategy for MVP: order ready matches by dependency depth, round priority, event priority, and stable match ID; choose the earliest valid court slot; report unscheduled matches and reasons. Advanced optimization is P1.

### Ranking engine

A ranking run selects eligible approved result/final-position revisions for a rule revision and period. It calculates immutable awards, applies expiry and best-results limits, sums by player/category, resolves configured ranking ties, and records movement relative to the previous completed run. Recalculation creates a new run and supersedes the old current run.

## 11. Transaction boundaries

Transactions are mandatory for:

- accepting an entry and creating its frozen event entry/invoice;
- posting or reversing a payment and allocations;
- publishing/locking or superseding a draw version;
- approving/correcting a result, setting the official revision, writing progression effects, dirtying standings/rankings/statistics, audit, and outbox;
- applying a schedule revision and all court/player reservations;
- publishing a safe snapshot and related document metadata.

Long-running PDF generation and large recalculations should run after commit through the outbox/job mechanism. Consumers must be idempotent. User-visible state distinguishes pending, complete, and failed jobs.

## 12. Authorization model

A policy decision uses:

```text
allowed = authenticated
       && activeMembership
       && organizationMatches
       && permissionGranted
       && resourceScopeMatches
       && lifecycleAllowsAction
       && ownershipRuleAllowsAction
```

Roles are permission bundles, not hard-coded authorization branches. Initial permissions include tournament/event/player/entry/draw/schedule/result/ranking/payment/publication/report/audit actions with `view`, `create`, `edit`, `submit`, `approve`, `publish`, `correct`, `archive`, or `manage` granularity as applicable.

A player-specific policy additionally checks that the linked profile owns the profile, entry, invitation, or personal view being changed. Financial and audit permissions are separate from general tournament administration.

## 13. Publication and privacy design

Administrative records are not exposed directly. Publication creates a revision pointing to approved source revisions and/or a privacy-safe projection. Public query models contain only fields needed by public pages.

Visibility values are PRIVATE, ORGANIZATION, TOURNAMENT_PARTICIPANTS, and PUBLIC. Public endpoints require both PUBLIC visibility and an active publication revision. Revoking publication removes public access without deleting the source history.

Field allowlists, not blocklists, define public player, entry, match, and document data. Automated contract tests scan public JSON/serialized props for forbidden private fields.

## 14. Security design

- Auth.js sessions use secure, HttpOnly, SameSite cookies and production-only Secure flags as appropriate.
- Password/provider behavior uses maintained Auth.js-compatible mechanisms selected in Phase 1.
- Login and recovery endpoints use rate limiting keyed to IP and normalized account identifiers without leaking account existence.
- Zod schemas validate commands; domain rules validate stateful invariants.
- Server Actions and Route Handlers call the same application services and policies.
- CSP, output encoding, safe Markdown handling, upload validation, and CSRF-safe mutation patterns are configured before public release.
- Logs redact tokens, credentials, private contacts, guardian/emergency details, and payment notes.
- Audit records contain safe diffs and opaque references rather than full sensitive payloads.
- Development seeds use synthetic identities and obvious test labels.

## 15. Time, money, and identifiers

- Store instants in UTC; store tournament local dates and IANA timezone separately.
- Default display timezone is `Africa/Kampala`.
- Use generated opaque IDs, with human-readable match numbers and slugs as separate fields.
- Store money as `amountMinor: bigint/int` and `currency: char(3)`; format UGX without decimal fractions by default.
- Avoid deriving official history from mutable names. Snapshot display names on published documents where reproducibility requires it while retaining source IDs.

## 16. API and error conventions

Server-rendered HTML is preferred for pages. Route Handlers serve public polling, exports, file delivery, and integrations; Server Actions serve authenticated form mutations where appropriate.

Commands return a typed result with stable error codes:

- `VALIDATION_ERROR`
- `AUTHENTICATION_REQUIRED`
- `PERMISSION_DENIED`
- `TENANT_MISMATCH`
- `STATE_CONFLICT`
- `CONCURRENCY_CONFLICT`
- `SCHEDULE_CONFLICT`
- `INVALID_SCORE`
- `DOWNSTREAM_IMPACT`
- `NOT_FOUND`

Errors shown to users omit internal details. Logs include a correlation ID. Mutation requests that can be retried accept an idempotency key.

## 17. Testing strategy

### Unit tests (Vitest)

- Draw golden/property tests for counts, uniqueness, seed placement, byes, reproducibility, and graph acyclicity.
- Scoring state machines and preset score validation.
- Standings cohorts, percentages, tie explanations, and unresolved reviews.
- Ranking awards, expiry, best-results, doubles credit, and corrections.
- Scheduling intervals, participant expansion, rest, dependencies, and greedy placement.
- Payment totals, allocations, waivers, refunds, and reversals.
- Permission policies and lifecycle transitions.

### PostgreSQL integration tests

- Composite tenant foreign keys and optional RLS.
- Unique, check, partial, and exclusion constraints.
- Transaction rollback and idempotency.
- Concurrent result approval, schedule assignment, and payment allocation.
- Public projection field allowlists.

### Playwright

Cover the eight end-to-end workflows in `REQUIREMENTS.md`, desktop and mobile score entry, direct-URL authorization failures, public/unpublished separation, PDF/CSV initiation, and archival retrieval.

### Quality gates

Each PR runs formatting, lint, type checks, affected unit/integration tests, migration validation where applicable, and production build. Phase gates run the full suite and documented manual acceptance checks.

## 18. Local topology

Proposed Docker Compose services after approval:

- `db`: PostgreSQL with persistent local volume and health check.
- `app`: optional containerized Next.js development/runtime; host execution remains supported.
- `worker`: same source image with the outbox worker command, only when asynchronous jobs are introduced.
- `mailpit`: optional development-only mail sink if password recovery/email verification needs email inspection.

Core use remains possible without internet connectivity after dependencies/images are installed. LAN access and production-grade offline-first browser synchronization are not assumed.

## 19. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Tennis rule ambiguity | Incorrect results/standings | Versioned presets, worked examples, tournament-policy configuration, stakeholder approval. |
| Seed/bye mistakes | Invalid draws | Golden/property tests, stored random seed/input hash, immutable versions. |
| Corrected upstream result | Corrupt downstream play | Impact graph, block unsafe correction, explicit controlled reset. |
| Tenant data leak | Severe privacy breach | Organization-carrying FKs, scoped repositories, policy tests, public allowlists, evaluated RLS. |
| Prisma gaps for PostgreSQL constraints | Integrity gap | Reviewed SQL migrations and database integration tests. |
| Concurrent scheduling/result updates | Duplicate/conflicting state | Exclusion constraints, transactions, row locks/optimistic versions. |
| Public cache shows drafts | Information leak | Explicit publication projections and tag-based invalidation after commit. |
| PDF bracket pagination | Unusable output | Early representative print prototypes and visual checks. |
| Scope size | Delayed MVP | Strict P0/P1/P2 boundaries and one phase at a time. |
| External dependency churn | Build instability | Pin compatible versions after official-doc review; renovate only through tested PRs. |

## 20. Approval decisions requested

The product owner should approve or amend:

1. The modular monolith and same-codebase worker approach.
2. Organization-scoped player profiles rather than one cross-organization master player.
3. The role/permission approach and whether result submitter may also approve when authorized.
4. The default standings policy and treatment of walkovers/retirements.
5. The knockout seed and bye policy.
6. The P0 deterministic greedy scheduler rather than full optimization.
7. The explicit-publication projection model.
8. The provisional scale targets in `REQUIREMENTS.md`.
9. The basic P0 interruption/resume workflow while advanced weather management remains P1.
10. CSV in P0 and Excel in P1.
