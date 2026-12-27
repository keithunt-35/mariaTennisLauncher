# Assumptions, Defaults, Conflicts, and Open Decisions

**Status:** Proposed for stakeholder review  
**Purpose:** Make inferred decisions visible before implementation

## 1. Specification precedence

1. The Ultimate Unified Product and Technical Specification, version 3.0, is authoritative.
2. The Updated Master Implementation Brief, version 2.0, confirms overlapping business decisions and MVP priorities.
3. The original master prompt adds detail only when it does not conflict with later briefs.
4. `PROJECT_BRIEF.md`, `REQUIREMENTS.md`, `DESIGN.md`, and `TASKS.md` become the working baseline only after approval.
5. Future scope changes require a recorded requirements/design amendment rather than silent implementation drift.

## 2. Working assumptions

These assumptions are non-blocking if the owner accepts them during Phase 0 review.

| ID | Assumption/default | Reason |
|---|---|---|
| ASM-001 | The MVP activates one organization, but all private domain records carry organization ownership. | Required tenant-ready architecture without building onboarding/subscriptions. |
| ASM-002 | A global login user may hold organization memberships; player profiles remain organization-scoped. | Avoids cross-tenant private profile coupling while allowing future multi-membership. |
| ASM-003 | Entry status uses `Accepted`, matching v3. Earlier `Approved` and `Confirmed` terms map to acceptance rather than creating extra states. | Removes conflicting vocabulary. |
| ASM-004 | Result submission and approval may be performed by the same administrator only when that role has both permissions and tournament policy allows direct approval. | Matches the confirmed workflow and supports small tournaments. |
| ASM-005 | Two default courts are seeded; administrators may configure 1–8 courts. Scheduling code never hard-codes two columns. | Reconciles two-court MVP with v3 court range. |
| ASM-006 | The default minimum rest is 30 minutes and maximum matches per player per day is three, both configurable per tournament. | Explicit v3 defaults. |
| ASM-007 | Uganda does not currently use daylight-saving time, but storage uses UTC and IANA zones so future venues remain correct. | Safe time modeling. |
| ASM-008 | UGX is stored as integer shillings with currency code `UGX`; no floating-point amounts are used. | UGX is normally displayed without fractional units. |
| ASM-009 | Payment recording is a private administrator capability. Players may see a simple status/balance for their own entry only if approved later; transaction details are not assumed visible. | Brief requires private financial information. |
| ASM-010 | Payment status does not block entry acceptance or draw inclusion unless an event explicitly enables a payment eligibility policy. | Confirmed independence of payment and entry decisions. |
| ASM-011 | Knockout MVP means single elimination; optional third-place playoff is supported. Consolation, qualifying draws, lucky losers, and double elimination are deferred. | Maintains P0 scope. |
| ASM-012 | Default seed placement follows the approved standard bands: 1 top, 2 bottom, 3–4 randomized into opposite halves/quarters, later bands distributed by configured templates. | Matches the brief while preserving configurability. |
| ASM-013 | Byes are allocated to higher seeds first when configured, then distributed fairly. They are structural nodes, not played matches. | Explicit domain requirement. |
| ASM-014 | Round-robin default tie order is match wins, two-way head-to-head, then configured multi-way set percentage and game percentage. Unresolved ties require review. | Matches v3 recommended default, not a universal rule claim. |
| ASM-015 | A match tiebreak counts as one set for match completion but its points do not automatically count as ordinary games in standings unless the event policy defines a conversion. | Prevents invented standings treatment. |
| ASM-016 | Walkover, retirement, default, disqualification, and abandoned-match effects are event-policy settings; the system ships editable defaults only after stakeholder approval. | Competition rules differ. |
| ASM-017 | The P0 scheduler uses deterministic earliest-valid-slot allocation with explicit unscheduled reasons. Full optimization is P1. | Delivers useful scheduling without premature optimization. |
| ASM-018 | Drag-and-drop is an enhancement over a fully functional validated scheduling form; it does not block P0 business capability. | Reduces UI risk while preserving requirement outcome. |
| ASM-019 | Basic suspend/resume, court closure, postponement, and rescheduling are P0 because the final scenario requires preserved interrupted scores. A rich weather operations board/API is P1. | Reconciles MVP priority conflict. |
| ASM-020 | Public polling for newly published information is P0. A richer live match centre is P1. | Reconciles v3 feature section with P1 prioritization. |
| ASM-021 | PDF, print, CSV, and link/WhatsApp sharing are P0. Native Excel files are P1 because CSV covers the mandatory structured export. | Reconciles general export list with P0 list. |
| ASM-022 | WhatsApp MVP sharing opens a standard WhatsApp share URL with a public resource link. No Business API, credentials, or automated message delivery is used. | Works locally without external dependency. |
| ASM-023 | Password recovery and optional verification use a local development mail sink or safely displayed development-only link; production transport is configured later. | Keeps local development independent. |
| ASM-024 | “Local-first” means the full platform runs on one machine and may be exposed to devices on the same LAN. It does not mean offline browser synchronization. | Practical tournament setup without adding sync complexity. |
| ASM-025 | Development seeds contain only synthetic, clearly labelled people and tournaments. | Privacy and data-quality requirement. |
| ASM-026 | Current stable compatible package versions are selected at Phase 1 start from official documentation, then pinned. | Avoids freezing obsolete versions in Phase 0. |
| ASM-027 | PostgreSQL row-level security is a design spike, not an untested promise. Composite organization keys and application policies are mandatory regardless. | RLS with ORM pooling requires validation. |
| ASM-028 | Documents and public pages display immutable/snapshotted labels where historical reproducibility requires them while retaining source IDs. | Name changes must not rewrite historical documents. |
| ASM-029 | Ordinary deletion is allowed only for unused drafts without dependent history. Otherwise records are deactivated, archived, superseded, reversed, or cancelled. | Historical preservation. |
| ASM-030 | The provisional supported maximum is 256 accepted entries per event and 2,000 players per organization until load tests or stakeholder estimates amend it. | Establishes a measurable engineering target. |

## 3. Conflicts resolved by this proposal

### Live match centre

The detailed v3 brief asks to implement a live match centre, while MVP prioritization lists it as P1. Resolution: P0 includes published current/upcoming/recent match data and polling; the dedicated richer live match centre is P1.

### Weather and interruptions

The detailed brief and final scenario require interruptions, while MVP prioritization places advanced weather management in P1. Resolution: P0 preserves partial scores, suspends/resumes matches, closes courts, postpones/reschedules, and publishes updates. Weather APIs and a sophisticated disruption dashboard are P1.

### Excel export

The broad export section includes Excel, while P0 explicitly calls out PDF and sharing and other briefs emphasize CSV. Resolution: CSV is P0; native `.xlsx` is P1 unless the owner promotes it.

### Entry status vocabulary

Earlier briefs use Approved/Confirmed; v3 uses Accepted. Resolution: Persist Pending, Accepted, Rejected, Waitlisted, and Withdrawn. “Approved entry” in user-facing prose means Accepted.

### Tournament status vocabulary

Earlier briefs contain Registration Open/Closed and Entries Under Review; v3 uses Entries Open/Closed and omits a separate review status. Resolution: use v3 states. Pending-entry counts express review workload without adding a tournament state.

### Scoring scope versus point-by-point scoring

The product requires correct Love/15/30/40/deuce/no-ad logic, but v3 defers live point-by-point scoring. Resolution: test game scoring as a domain state machine and accept official MVP results primarily as structured set/tiebreak scores. Live point capture is P2 unless promoted.

### Automatic scheduling versus advanced optimization

The brief requires automatic scheduling but prioritizes advanced scheduling later. Resolution: P0 uses a deterministic greedy earliest-valid-slot algorithm that honors hard constraints and reports capacity failures. Optimization and sophisticated drag-and-drop are P1.

### Multiple organizations

The architecture must support multiple organizations, while MVP activates one. Resolution: model tenant ownership and memberships now; defer onboarding, subscriptions, cross-tenant administration, and multi-organization product UI.

## 4. Decisions requiring owner approval before implementation

These are blocking for Gate 0 because they materially affect rules, schema, authorization, or acceptance tests.

### Business and identity

- **Q-001:** Is one email address allowed to register only one global login account? Proposed: yes, case-insensitive normalized uniqueness.
- **Q-002:** May one user belong to multiple organizations later? Proposed: yes; the MVP auto-selects the single seeded membership.
- **Q-003:** Are organization-scoped player profiles acceptable, or must one universal player identity be shared across organizations? Proposed: organization-scoped profiles with future federation/external IDs.
- **Q-004:** Which profile fields are mandatory at account creation versus before event entry? Proposed: account requires first name, last name, email, password; event entry requires completed event-specific eligibility fields.
- **Q-005:** What age defines a minor, and what guardian consent evidence/retention is required? Proposed: configurable organization age threshold with consent required before entry when applicable.

### Permissions and workflow

- **Q-006:** Confirm the initial permission matrix and whether the primary tournament administrator may enter and directly approve a result. Proposed: yes when explicitly granted; officials submit only by default.
- **Q-007:** Is a separate finance role needed in MVP? Proposed: model permissions but do not require a separate seeded role; organization admin receives them.
- **Q-008:** Who may intentionally override rest or availability warnings? Proposed: tournament administrator with `schedule.override`, reason required; court/player overlaps remain impossible.

### Draws and entries

- **Q-009:** Confirm the seed-band placement and bye policy in ASM-012/013 for all supported draw sizes.
- **Q-010:** Should a third-place playoff default off or on? Proposed: off, event-configurable.
- **Q-011:** When an accepted entry withdraws before lock, is waitlist promotion automatic or administrator-confirmed? Proposed: system suggests the first eligible entry; administrator confirms and notification is created.
- **Q-012:** Are late entries after registration close always administrator-only? Proposed: yes, with reason and audit.
- **Q-013:** Are partner substitutes ever permitted after draw publication? Proposed: only authorized exceptional replacement with a new draw revision and impact review.

### Scoring and standings

- **Q-014:** Approve the exact scoring preset parameters, especially short-set tiebreak trigger and pro-set 8/9-game options.
- **Q-015:** Approve default treatment of retirement, walkover, default, disqualification, and abandoned outcomes for played-match statistics, set/game standings values, and ranking points.
- **Q-016:** Approve how match tiebreaks contribute to set/game percentages. Proposed: one set won/lost; no ordinary games unless an event rule supplies a documented conversion.
- **Q-017:** Approve the default multi-way tie procedure and whether head-to-head is reapplied when a multi-way cohort reduces to two.
- **Q-018:** What authorized methods resolve an otherwise unresolved tie? Proposed: administrator records the published-regulation method and reason; “draw of lots” is available only if event rules explicitly allow it.

### Rankings

- **Q-019:** Approve editable default points: Champion 100, Finalist 70, Semifinalist 50, Quarterfinalist 25, Last 16 10, Earlier 5.
- **Q-020:** What initial ranking season/expiry should demo data use? Proposed: calendar year, no expiry within the season, configurable later.
- **Q-021:** Do doubles partners each receive the full configured team award or half? Proposed: each receives the full individual award specified by the doubles rule.

### Payments

- **Q-022:** Are overpayments permitted? Proposed: reject by default; record a separate unapplied credit only in a later phase.
- **Q-023:** Are partial refunds and fee waivers required in P0? Proposed: yes, through allocations/reversals and explicit waiver records.
- **Q-024:** May players view their own amount due and payment status? Proposed: yes for amount due/paid/balance, but not administrator notes or recorder details.
- **Q-025:** Is receipt numbering organization-wide or tournament-specific? Proposed: organization-wide unique sequential display number with immutable internal ID.

### Publication, documents, and operations

- **Q-026:** Can draws, schedules, results, standings, and rankings be published independently? Proposed: yes, each has an explicit publication revision.
- **Q-027:** Should accepted entry lists be public by default? Proposed: no; administrator explicitly publishes a privacy-safe list.
- **Q-028:** Should public pages be search-engine indexable in MVP? Proposed: published pages indexable, private/unpublished routes `noindex` and inaccessible.
- **Q-029:** Confirm CSV is P0 and native Excel is P1.
- **Q-030:** Confirm LAN access is expected and offline synchronization is not.
- **Q-031:** What local backup frequency and recovery objective should the operator follow during a live tournament? Proposed: automated backup before each playing day and after each session, plus manual pre-draw/pre-result-correction snapshots; restore target under one hour.

## 5. Non-blocking decisions before affected phases

- Final organization/product name, logo, and exact visual brand.
- Tournament public slug naming conventions and domain name.
- Exact PDF typography, sponsor placement, and paper orientation by document.
- Notification wording and retention period.
- Profile photograph size/format limits and local storage directory.
- CSV import templates and whether bulk import is promoted from P1.
- Exact browser minimum versions beyond current stable releases.
- Production hosting, object storage, email provider, observability service, and deployment workflow.
- Search-engine/social preview policy and analytics consent.
- Advanced ranking, consolation, qualifying, team-event, and federation rules.

## 6. Risks to monitor

| Risk | Trigger | Response |
|---|---|---|
| Domain rules are approved only in prose | Different stakeholders interpret outcomes differently | Add worked examples and golden tests before engine implementation. |
| Large PRs hide rule defects | A phase is delivered as one code dump | Enforce behavior-sized PR boundaries in `TASKS.md`. |
| Tenant IDs are omitted from a new relation | Cross-organization data can link | Schema checklist, composite FKs, integration tests, optional RLS. |
| Draw correction overwrites published history | Public/audit records disagree | Immutable draw versions and controlled supersession. |
| Result correction ignores played dependencies | Wrong players have played downstream | Dependency impact graph and blocked correction until reset plan approved. |
| Schedule UI bypasses server validation | Conflicts appear under concurrency | Database exclusion constraints plus transactional service validation. |
| Financial totals are mutable or floating-point | Balance/audit discrepancies | Integer money, immutable ledger entries, reversals, row locks. |
| Public serialization reuses admin DTOs | Private data leak | Dedicated allowlisted public projections and contract tests. |
| Package/API churn delays foundation | Incompatible latest packages | Official-doc compatibility spike and pinned versions in first implementation PR. |
| MVP expands into P1/P2 | Delayed usable product | Gate reviews, explicit exclusions, no opportunistic future features. |

## 7. Approval record

Complete this section during review:

- Product owner approval: _pending_
- Business stakeholder approval: _pending_
- Tournament rules approval: _pending_
- Technical/security approval: _pending_
- Date approved: _pending_
- Approved amendments/decision references: _pending_
