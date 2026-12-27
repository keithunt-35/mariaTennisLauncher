# Requirements

**Status:** Proposed for review  
**Authority:** `PROJECT_BRIEF.md`  
**Scope:** Product requirements and testable acceptance criteria  
**Implementation gate:** No implementation until this specification is approved

## 1. Conventions

- **P0** means mandatory MVP.
- **P1** means immediate post-MVP improvement.
- **P2** means future expansion.
- “Official result” means the current approved result revision.
- “Published” means explicitly released to the public through the publication workflow.
- “Organization-scoped” means the record belongs directly or transitively to one organization and cannot be accessed through another organization context.
- Requirement IDs remain stable. A changed requirement must keep a revision note rather than being silently renumbered.

## 2. Personas and access requirements

### IAM and organizations

- **REQ-IAM-001 (P0):** The system shall allow public account registration, login, logout, password recovery, account activation/deactivation, and secure session management.
- **REQ-IAM-002 (P0):** The system shall support optional email verification controlled by organization settings.
- **REQ-IAM-003 (P0):** The system shall model organizations, organization memberships, roles, and permissions from the first migration.
- **REQ-IAM-004 (P0):** The MVP shall seed one active organization while keeping organization-owned data tenant-isolated.
- **REQ-IAM-005 (P0):** The server shall authorize every protected query and mutation using authenticated identity, active organization membership, permission, resource scope, and resource state.
- **REQ-IAM-006 (P0):** Public routes shall be unauthenticated and read-only.
- **REQ-IAM-007 (P0):** The system shall support organization administrator, tournament administrator, official/scorekeeper, player/member, and public visitor capabilities without granting officials implicit administrative rights.
- **REQ-IAM-008 (P0):** Authentication endpoints shall be rate-limited and shall not reveal whether an account exists through distinguishable recovery responses.

**Acceptance criteria**

1. A new visitor can register, authenticate, end a session, and request password recovery.
2. A player cannot call an administrator mutation by using its URL directly.
3. An official with score-entry permission but without result-approval permission can submit but cannot approve a result.
4. A user without active organization membership cannot read that organization’s private records.
5. The same server permission checks apply to UI actions, Server Actions, and Route Handlers.

### Player identities and profiles

- **REQ-PLY-001 (P0):** A player profile shall exist independently of a login account so administrators can register offline players.
- **REQ-PLY-002 (P0):** An authenticated user shall be linkable to an existing unclaimed player profile through an authorized, duplicate-aware workflow.
- **REQ-PLY-003 (P0):** A profile shall support name, photograph, email, phone, date of birth, gender where relevant, club/academy, country, playing hand, biography, privacy settings, active status, emergency contact, and guardian data where applicable.
- **REQ-PLY-004 (P0):** The system shall prevent or flag probable duplicate profiles using normalized identity fields and an administrator review workflow.
- **REQ-PLY-005 (P0):** Administrators shall be able to search, filter, create, edit, activate, deactivate, and view player history.
- **REQ-PLY-006 (P0):** A player shall be able to edit permitted fields on their own linked profile but not official history, ranking awards, or match records.
- **REQ-PLY-007 (P0):** Deactivation shall preserve historical tournament and match references.
- **REQ-PLY-008 (P0):** Public player views shall expose only fields explicitly marked public.

**Acceptance criteria**

1. An administrator can create a player without creating login credentials.
2. A user cannot link themselves to a claimed profile or another person’s profile without authorization.
3. Deactivating a player prevents new self-service entries but leaves prior results readable to authorized users.
4. Public responses never include private contact, birth date, emergency contact, guardian, or administrative-note fields.

## 3. Tournament and event requirements

### Tournaments

- **REQ-TRN-001 (P0):** An organization administrator or authorized tournament administrator shall be able to create and edit multiple tournaments.
- **REQ-TRN-002 (P0):** A tournament shall store name, unique public slug, description, branding, venue/location, dates, registration dates, director, organizer contact, daily playing hours, default rest period, default duration, currency, status, visibility, and publication metadata.
- **REQ-TRN-003 (P0):** Supported lifecycle states shall be Draft, Entries Open, Entries Closed, Draw Preparation, Ready to Publish, In Progress, Completed, Cancelled, and Archived.
- **REQ-TRN-004 (P0):** Lifecycle transitions shall be server-validated, permission-controlled, and audited.
- **REQ-TRN-005 (P0):** Archival shall preserve tournaments, entries, draws, schedules, results, standings, rankings, payments, documents, and audit history.
- **REQ-TRN-006 (P0):** Published tournament information shall remain independent from unpublished administrative changes until republished.

### Events and rules

- **REQ-EVT-001 (P0):** A tournament shall contain one or more independently configured events.
- **REQ-EVT-002 (P0):** Events shall support singles, doubles, and mixed doubles plus custom categories and age bands.
- **REQ-EVT-003 (P0):** Each event shall define eligibility, capacity, registration rules, fee, draw format, scoring rule revision, seeding method, qualification rules, standings policy, ranking policy, status, and publication state.
- **REQ-EVT-004 (P0):** Draw format and scoring format shall be independent settings.
- **REQ-EVT-005 (P0):** Rules referenced by a published draw or started match shall be immutable revisions; later changes create a new revision.
- **REQ-EVT-006 (P0):** Server validation shall enforce gender, age, capacity, deadline, duplicate-entry, and team-composition rules.
- **REQ-EVT-007 (P1):** Events may define round-specific scoring overrides that are visible before affected matches.

**Acceptance criteria**

1. An administrator can create Men’s Singles, Women’s Singles, and Men’s Doubles in one tournament with different draw and scoring configurations.
2. An event cannot enter Draw Preparation until minimum configuration and accepted-entry requirements pass validation.
3. A published event’s scoring configuration cannot be edited in place.
4. An archived tournament remains viewable according to its publication and authorization rules.

## 4. Entry, doubles, and waitlist requirements

- **REQ-ENT-001 (P0):** A registered player shall be able to request entry into an eligible event while entries are open.
- **REQ-ENT-002 (P0):** Registration approval and event-entry acceptance shall be separate decisions.
- **REQ-ENT-003 (P0):** Entry application states shall be Pending, Accepted, Rejected, Waitlisted, and Withdrawn.
- **REQ-ENT-004 (P0):** Administrators shall be able to submit entries for offline players and record an authorized deadline exception.
- **REQ-ENT-005 (P0):** Only accepted entries shall be eligible for draw generation.
- **REQ-ENT-006 (P0):** A player or team shall not have more than one active accepted entry in the same event unless an explicit future rule permits it.
- **REQ-ENT-007 (P0):** A doubles team shall have exactly two player members in a frozen roster revision used by the entry.
- **REQ-ENT-008 (P0):** Players shall be able to send, accept, or reject doubles invitations, and administrators shall be able to confirm or correct teams before draw lock.
- **REQ-ENT-009 (P0):** Mixed-doubles team composition shall satisfy the event’s configured eligibility policy.
- **REQ-ENT-010 (P0):** Before draw lock, withdrawal may promote the first eligible waitlisted entry according to the published policy.
- **REQ-ENT-011 (P0):** After draw publication, replacements shall require authorization, reason capture, and audit history.
- **REQ-ENT-012 (P1):** Administrators shall be able to import players and entries from CSV with preview, duplicate detection, validation, and row-level errors.

**Acceptance criteria**

1. A self-service entry displays Pending until an administrator accepts, rejects, or waitlists it.
2. Payment state does not automatically change entry state.
3. An unaccepted entry cannot appear in a draw-generation input.
4. A doubles entry cannot be accepted with one or three members.
5. A post-publication replacement leaves the prior draw version and reason auditable.

## 5. Manual payment requirements

- **REQ-PAY-001 (P0):** Administrators with financial permission shall record manual UGX payments against entry-related invoices.
- **REQ-PAY-002 (P0):** The system shall support Cash, Bank Transfer, Mobile Money, and Other methods.
- **REQ-PAY-003 (P0):** Payment data shall include amount, date, method, payer/entry, reference, receipt number, recorder, and private notes.
- **REQ-PAY-004 (P0):** Multiple payments may be allocated to one invoice, and one payment may be corrected only through an immutable reversal/correction workflow.
- **REQ-PAY-005 (P0):** The system shall calculate expected amount, paid amount, refunded/reversed amount, and outstanding balance without floating-point arithmetic.
- **REQ-PAY-006 (P0):** Derived statuses shall include Unpaid, Partially Paid, Paid, Waived, and Refunded.
- **REQ-PAY-007 (P0):** Entry acceptance and payment status shall remain independent unless an event’s explicit eligibility policy requires payment before draw inclusion.
- **REQ-PAY-008 (P0):** Financial data and reports shall never be public.
- **REQ-PAY-009 (P0):** The system shall generate a private printable payment record or receipt.

**Acceptance criteria**

1. Two UGX 25,000 payments against UGX 50,000 produce Paid with zero balance.
2. One UGX 25,000 payment produces Partially Paid with UGX 25,000 outstanding.
3. Reversing a posted transaction preserves both the original and reversal.
4. A player or public visitor cannot access another entry’s private payment details.

## 6. Draw requirements

### Common draw behavior

- **REQ-DRW-001 (P0):** Draw generation shall use accepted, eligible event entries and store a frozen input set, seed assignments, algorithm version, random seed, and output hash.
- **REQ-DRW-002 (P0):** Draws shall be versioned. Publication locks a version against in-place structural editing.
- **REQ-DRW-003 (P0):** Authorized exceptional changes shall create a new version or controlled edit record with actor, time, reason, and before/after data.
- **REQ-DRW-004 (P0):** The UI shall render professional desktop, mobile, print, and PDF draw views with names, teams, seeds, match identifiers, round labels, status, score, and winner emphasis.

### Round robin

- **REQ-DRW-010 (P0):** The round-robin engine shall use the circle method and generate each unordered pair exactly once per group.
- **REQ-DRW-011 (P0):** It shall support odd and even group sizes, with rest rounds rather than fake matches for odd groups.
- **REQ-DRW-012 (P0):** It shall support one or more groups and manual, random, or seeded allocation.
- **REQ-DRW-013 (P0):** For N entries in a group it shall generate `N × (N - 1) / 2` fixtures; even N uses `N - 1` rounds and odd N uses N rounds.
- **REQ-DRW-014 (P0):** No fixture shall contain the same entry twice or duplicate another fixture in the same stage.
- **REQ-DRW-015 (P0):** Configured qualifiers may feed a later knockout stage without changing completed group history.

### Knockout

- **REQ-DRW-020 (P0):** The knockout engine shall calculate the next power-of-two bracket size for supported entry counts from 2 through at least 64.
- **REQ-DRW-021 (P0):** It shall place seed 1 at the top, seed 2 at the bottom, and distribute subsequent seed bands according to the approved configurable placement policy.
- **REQ-DRW-022 (P0):** It shall assign byes to higher seeds first where configured and distribute them to avoid unnecessary bye-to-bye paths.
- **REQ-DRW-023 (P0):** A bye shall produce structural advancement without creating a played match, win, result, or ranking award.
- **REQ-DRW-024 (P0):** Unseeded entries shall be randomized reproducibly using the stored random seed.
- **REQ-DRW-025 (P0):** An approved winner shall advance to exactly the dependent slot(s) configured by the bracket.
- **REQ-DRW-026 (P0):** Third-place playoffs shall be optional per event.
- **REQ-DRW-027 (P0):** Correcting an upstream approved result after dependent play exists shall require impact review and controlled downstream reset.

**Acceptance criteria**

1. Five-player round robin produces 10 fixtures in five rounds with one rest per player.
2. Six-player round robin produces 15 fixtures in five rounds.
3. Thirteen-entry knockout uses a 16-slot structure with three byes and requires 12 played matches to determine a champion.
4. Re-running the same inputs, algorithm version, and random seed produces the same output hash.
5. No bye is counted in played/won match statistics.
6. Required automated cases cover 4, 5, 8, 13, 16, and 32 entries, multiple groups, seeds, byes, duplicates, and progression.

## 7. Scoring and result requirements

### Scoring rules

- **REQ-SCR-001 (P0):** Scoring shall be represented as versioned structured rules, not free-form text.
- **REQ-SCR-002 (P0):** Supported presets shall include best-of-three tiebreak sets, best-of-three with a ten-point deciding match tiebreak, best-of-three short sets, one standard set, one short set, configurable pro set, seven/ten-point tiebreak-only matches, and no-ad games.
- **REQ-SCR-003 (P0):** A rule shall define sets to win, games to win, game margin, tiebreak trigger, target, margin, game scoring mode, and deciding-set replacement.
- **REQ-SCR-004 (P0):** A tiebreak shall require both target score and two-point margin.
- **REQ-SCR-005 (P0):** Standard tiebreak-set notation and match-tiebreak notation shall remain distinct, including `7–6(4)` and `[10–7]`.
- **REQ-SCR-006 (P0):** Once the winning number of sets is reached, additional sets shall be rejected.
- **REQ-SCR-007 (P0):** The validator shall distinguish complete, valid partial, and invalid score states.

### Results

- **REQ-RES-001 (P0):** Match outcomes shall include Completed, Walkover, Retirement, Default, Disqualification, Suspended, Abandoned, Postponed, and Cancelled.
- **REQ-RES-002 (P0):** Exceptional outcomes shall follow event policy for winner, standings, statistics, and rankings and shall require a reason where configured.
- **REQ-RES-003 (P0):** A suspended match shall preserve its partial score and may resume.
- **REQ-RES-004 (P0):** Result workflow shall distinguish draft/in-progress, submitted, approved, published, disputed, and corrected revisions.
- **REQ-RES-005 (P0):** Only authorized officials and administrators shall enter or submit results.
- **REQ-RES-006 (P0):** Only a user with approval permission shall approve a valid submitted result; an authorized administrator may enter and approve directly when policy permits.
- **REQ-RES-007 (P0):** Only the current approved revision shall affect progression, standings, rankings, and official statistics.
- **REQ-RES-008 (P0):** Approval and correction shall be transactional, idempotent, and auditable.

**Acceptance criteria**

1. A standard tiebreak set rejects 6–5 and 8–6 as completed scores.
2. It accepts 7–6 only with a valid recorded tiebreak score.
3. A deciding-match-tiebreak format rejects an ordinary third set.
4. A 10–9 match tiebreak is incomplete; 12–10 is complete.
5. An unapproved result changes no official derivative.
6. A walkover is distinguishable from a played win and follows configured statistics policy.
7. Correcting an approved result recalculates affected derivatives or blocks with a clear downstream-impact report.

## 8. Standings and progression requirements

- **REQ-STD-001 (P0):** The system shall recalculate round-robin standings from current approved result revisions.
- **REQ-STD-002 (P0):** Standing rows shall show position, competitor, played, won, lost, sets for/against, set percentage/difference, games for/against, game percentage/difference, points, and qualification state as configured.
- **REQ-STD-003 (P0):** Tie-break criteria shall be ordered, configurable, explainable, and versioned with the event.
- **REQ-STD-004 (P0):** The default policy shall use match wins, two-way head-to-head, and configured multi-way set/game percentage logic, subject to the published event rules.
- **REQ-STD-005 (P0):** Administrative outcomes and incomplete matches shall follow an explicit standings policy.
- **REQ-STD-006 (P0):** An unresolved tie shall be flagged for authorized documented resolution and shall not be resolved arbitrarily.
- **REQ-STD-007 (P0):** Knockout views shall show round reached, victories, and final finishing position after completion.

**Acceptance criteria**

Automated tests cover clear first place, two-way and three-way ties, head-to-head, set and game percentages, walkovers, retirements, and unresolved ties. Every displayed ordering exposes the criteria that decided it.

## 9. Court and scheduling requirements

- **REQ-SCH-001 (P0):** The seed data shall create Court 1 and Court 2; authorized users may configure 1–8 courts.
- **REQ-SCH-002 (P0):** Courts shall store venue, name, surface, availability, operating hours, and maintenance state.
- **REQ-SCH-003 (P0):** A schedule assignment shall store match, court, date/time or sequence semantics, duration, status, priority, notes, actual start, and actual finish.
- **REQ-SCH-004 (P0):** Supported semantics shall include fixed start, Not Before, and Followed By.
- **REQ-SCH-005 (P0):** The system shall prevent overlapping active reservations for one court.
- **REQ-SCH-006 (P0):** It shall prevent overlapping active reservations for any player across singles, doubles, and mixed doubles.
- **REQ-SCH-007 (P0):** It shall enforce configured minimum rest, maximum matches per day, court hours/closures, availability, existing bookings, and bracket dependencies.
- **REQ-SCH-008 (P0):** It shall explain every detected conflict and shall not silently overwrite another schedule.
- **REQ-SCH-009 (P0):** An authorized intentional override shall require a reason and audit record; impossible overlaps shall remain prohibited.
- **REQ-SCH-010 (P0):** Administrators shall be able to assign, move, reschedule, postpone, and prioritize matches and publish an Order of Play.
- **REQ-SCH-011 (P0):** Views shall include daily, weekly, court-based, calendar/list, and printable Order of Play representations, with MVP interaction allowed to be form-based before drag-and-drop enhancement.
- **REQ-SCH-012 (P0):** Automatic or assisted scheduling shall report unscheduled matches and capacity shortfalls rather than force invalid placements.
- **REQ-SCH-013 (P1):** Rich drag-and-drop and advanced optimization shall improve the validated P0 scheduling workflow.

**Acceptance criteria**

1. Two matches cannot occupy Court 1 at overlapping times.
2. A doubles player cannot overlap with their singles match on Court 2.
3. A match cannot violate the configured 30-minute default rest without authorized review.
4. A dependent knockout match cannot be confirmed before its participants can be known and rested.
5. Tests cover 2, 3, and 4 courts, rest periods, closures, dependencies, postponement, and rescheduling.

## 10. Rankings and statistics requirements

- **REQ-RNK-001 (P0):** Cumulative rankings shall be separate from tournament standings.
- **REQ-RNK-002 (P0):** Ranking schemes shall support singles, doubles, mixed, gender, junior, category, and season scopes.
- **REQ-RNK-003 (P0):** Versioned rules shall support participation, approved match wins, finishing positions, category multipliers, expiration, period, and best-results limits.
- **REQ-RNK-004 (P0):** Doubles awards shall credit both members according to the configured rule.
- **REQ-RNK-005 (P0):** Ranking runs shall record exact source revisions and produce current position, prior position, movement, points, and contribution details.
- **REQ-RNK-006 (P0):** Result corrections and expiry shall trigger deterministic recalculation.
- **REQ-RNK-007 (P0):** Public labels shall identify rankings as organization-calculated, not official federation rankings.
- **REQ-STA-001 (P0):** Player statistics shall distinguish singles/doubles, played outcomes, administrative outcomes, wins/losses, appearances, titles, runner-up finishes, and historical results according to configured policy.

**Acceptance criteria**

Tests cover singles, doubles, multiple tournaments, seasons, corrected results, expired points, ties, and recalculation. Every ranking point is traceable to a rule revision and source result or finish.

## 11. Publication, public portal, and notifications

- **REQ-PUB-001 (P0):** Tournament, event, entry list, draw, schedule, result, standing, ranking, announcement, player profile, and document visibility shall be explicitly controlled.
- **REQ-PUB-002 (P0):** Public pages shall show only published snapshots or publication-safe projections.
- **REQ-PUB-003 (P0):** Clean public URLs shall include tournament overview, event, draw, schedule, results, standings, rankings, and player resources.
- **REQ-PUB-004 (P0):** Public tournament pages shall include filters for event, date, court, player, and status where relevant.
- **REQ-PUB-005 (P0):** Polling shall update published operational information without full-page refresh; a richer live match centre is P1.
- **REQ-PUB-006 (P0):** Unpublished resources shall return no private payload even when requested directly.
- **REQ-NOT-001 (P0):** The internal notification centre shall support entry, doubles, draw, schedule, court, result, postponement, and announcement events.
- **REQ-NOT-002 (P1):** External email and WhatsApp Business delivery may consume notification events but shall not be required for core operation.

**Acceptance criteria**

1. A visitor can view a published tournament without logging in.
2. An unpublished draw cannot be read through its guessed identifier or URL.
3. Publishing a corrected result updates the public projection after approval/publication policy permits it.
4. Private fields never appear in HTML, serialized props, API responses, metadata, or public exports.

## 12. Documents, exports, and sharing

- **REQ-DOC-001 (P0):** The system shall generate A4-readable PDFs for draws, group fixtures, Order of Play, results, standings, rankings, and authorized payment records.
- **REQ-DOC-002 (P0):** Documents shall include tournament/event identity, venue/date as relevant, generation timestamp, last-updated timestamp, logo when present, and page numbers where practical.
- **REQ-DOC-003 (P0):** CSV exports shall be UTF-8, correctly escaped, documented, stable, and permission-filtered.
- **REQ-DOC-004 (P0):** Browser print layouts shall omit navigation and protect private fields.
- **REQ-DOC-005 (P0):** Copy-link, native sharing where available, email links, and WhatsApp-compatible share URLs shall target the exact published resource.
- **REQ-DOC-006 (P1):** Excel exports may be added after equivalent CSV output is verified.

**Acceptance criteria**

PDF and print tests verify readable tournament identity, no clipped critical data, and no private fields. CSV tests cover commas, quotes, line breaks, Unicode names, stable headers, and organization isolation.

## 13. Administration and audit requirements

- **REQ-ADM-001 (P0):** The dashboard shall derive counts and lists from persisted data and show meaningful empty states.
- **REQ-ADM-002 (P0):** It shall show tournaments, players, entries, matches, result approvals, courts, payments, and recent activities according to permission.
- **REQ-AUD-001 (P0):** Draw changes, result submissions/approvals/corrections, ranking adjustments, entry decisions, payment reversals, schedule changes/overrides, publication, role changes, and tournament cancellation/archival shall be audited.
- **REQ-AUD-002 (P0):** Audit events shall record organization, actor, action, resource, timestamp, correlation identifier, reason where required, and safe before/after detail.
- **REQ-AUD-003 (P0):** Audit history shall be append-only to ordinary application roles and shall avoid secrets or unnecessary private data.

## 14. Non-functional requirements

### Security and privacy

- **REQ-NFR-SEC-001:** Passwords shall use the maintained secure hashing mechanism selected with Auth.js; raw passwords shall never be logged or stored.
- **REQ-NFR-SEC-002:** Zod or equivalent server validation shall cover all untrusted input.
- **REQ-NFR-SEC-003:** Database access shall use parameterized ORM operations and reviewed raw SQL only where required for PostgreSQL constraints.
- **REQ-NFR-SEC-004:** State-changing browser requests shall use the selected framework’s CSRF-safe pattern.
- **REQ-NFR-SEC-005:** File uploads shall validate type, size, content, storage path, and access policy.
- **REQ-NFR-SEC-006:** Secrets shall use environment variables and shall not enter Git, client bundles, logs, or exports.
- **REQ-NFR-SEC-007:** Security tests shall cover direct API bypass, tenant isolation, score approval, financial access, private profile fields, and session behavior.

### Integrity and reliability

- **REQ-NFR-DAT-001:** Critical operations shall use transactions and idempotency keys where retries could duplicate effects.
- **REQ-NFR-DAT-002:** Organization-owned foreign keys shall prevent cross-organization relationships.
- **REQ-NFR-DAT-003:** Historical records shall use restrictive deletion and archival/revision policies.
- **REQ-NFR-DAT-004:** Concurrent edits to mutable aggregates shall use optimistic concurrency or equivalent conflict detection.
- **REQ-NFR-DAT-005:** Local backup and restore instructions shall be tested before MVP acceptance.

### Performance and scale

- **REQ-NFR-PERF-001:** List queries shall be paginated or bounded and indexed by their organization and filter keys.
- **REQ-NFR-PERF-002:** At the provisional MVP scale of 2,000 players per organization, 256 entries per event, 10 concurrent officials, and 100 public viewers, ordinary cached/read queries should complete within 500 ms server time at p95 on the agreed local reference machine; document/export jobs may run asynchronously.
- **REQ-NFR-PERF-003:** Draw, standings, and ranking calculations shall be deterministic and benchmarked at supported maximum input sizes.

### Accessibility, usability, and compatibility

- **REQ-NFR-UX-001:** Core workflows shall target WCAG 2.2 AA, keyboard navigation, visible focus, semantic labels, sufficient contrast, understandable errors, and touch targets of at least 44×44 CSS pixels where practical.
- **REQ-NFR-UX-002:** Administration, member, public, and score-entry workflows shall support current desktop and mobile versions of Chrome, Safari, Firefox, and Edge.
- **REQ-NFR-UX-003:** Dates and times shall be stored as UTC instants where applicable and displayed in Africa/Kampala by default.

### Local operation and observability

- **REQ-NFR-OPS-001:** The application and PostgreSQL shall run locally with documented commands and no paid service dependency.
- **REQ-NFR-OPS-002:** `.env.example` shall contain names and safe descriptions only, never usable secrets.
- **REQ-NFR-OPS-003:** Structured logs shall include correlation IDs and exclude passwords, session tokens, emergency contacts, and unnecessary personal/financial data.
- **REQ-NFR-OPS-004:** Health checks shall distinguish process liveness from database readiness.
- **REQ-NFR-OPS-005:** Errors shall be safe for users and diagnostic for authorized operators.

### Quality gates

- **REQ-NFR-QA-001:** Type checking, linting, unit tests, integration tests, security tests, Playwright tests, and production build shall pass before a phase is declared complete.
- **REQ-NFR-QA-002:** Core engines shall be pure and independently unit-testable wherever practical.
- **REQ-NFR-QA-003:** Every P0 requirement shall map to at least one verification method before MVP sign-off.
- **REQ-NFR-QA-004:** A rendered page alone shall not count as feature completion.

## 15. End-to-end acceptance workflows

- **E2E-A:** Public registration → profile completion → eligible event selection → pending entry → administrator acceptance → player notification.
- **E2E-B:** Administrator login → tournament with two courts → singles and doubles events → rules/fees → entry review → payment installments → draw generation/publication → schedule/publication.
- **E2E-C:** Official login → assigned match → adaptive score entry → submission → administrator approval.
- **E2E-D:** Approved result → validated winner → round-robin recalculation or knockout advancement → statistics and ranking recalculation → publication.
- **E2E-E:** Public visitor → tournament → draw → Order of Play → result → standings/rankings → PDF/CSV/share link, without private data.
- **E2E-F:** Partial payment → second installment → balance/status update → private printable record.
- **E2E-G:** Suspended match with partial score → reschedule with conflict checks → resume → submit/approve without losing the earlier score.
- **E2E-H:** Complete tournament → calculate final positions/rankings → archive → retrieve preserved public and administrative history.

## 16. Explicitly deferred

Online payments, multiple actively onboarded organizations, subscriptions, official federation integrations, native apps, point-by-point live scoring, WhatsApp Business delivery, advanced weather APIs, microservices, and advanced tournament formats are not P0.
