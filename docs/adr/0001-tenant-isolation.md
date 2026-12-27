# ADR 0001: Tenant Isolation Strategy

**Status:** Accepted for the single-organization MVP  
**Date:** 27 December 2026

## Context

The MVP activates one organization, while the relational model must support multiple organizations later. Tenant isolation must not depend on client-side filtering. PostgreSQL row-level security was evaluated against Prisma ORM 8.0.1's GA PostgreSQL contract and runtime.

The stock Prisma PostgreSQL runtime supports transactions and raw SQL, but Prisma 8's documented policy authoring and role-binding workflow currently targets its Supabase extension. Introducing undeclared custom policies would make strict contract verification report schema drift. Introducing a custom transaction/session binding layer before authentication and repositories exist would also create an untested security boundary.

## Decision

The single-organization MVP uses defense in depth without activating RLS yet:

1. Every tenant-owned record carries `organization_id` directly or through an organization-carrying parent.
2. Cross-tenant relations use composite foreign keys containing `organization_id`.
3. Application use cases and repositories must require an explicit organization scope.
4. Authorization checks compare membership organization, active organization, and resource organization on every protected operation.
5. Public projections use explicit allowlisted queries and never expose administrative models directly.
6. The database runtime role remains non-superuser and cannot create schemas, databases, or roles.
7. Integration tests must attempt cross-organization links and direct authorization bypasses.

RLS is a mandatory gate before activating a second organization. It is not optional for multi-organization production use.

## RLS activation gate

Before multiple organizations are enabled, a focused migration and security review must:

- represent every policy in the Prisma contract so strict verification remains clean;
- set organization context transaction-locally, never as persistent connection state;
- force RLS for the runtime role on every tenant-owned table;
- define deny-by-default behavior when organization context is absent;
- keep global identity and permission-catalogue tables outside tenant policies where appropriate;
- verify connection-pool reuse cannot carry context between requests;
- test reads, inserts, updates, deletes, joins, background jobs, public projections, and administrator support access across at least two organizations;
- prove the migration owner can maintain tables without making the runtime role a bypass role.

## Consequences

- The MVP is safe only under the documented one-active-organization constraint plus mandatory server authorization.
- A compromised runtime database credential could read tenant rows because RLS is not yet active. This is an accepted MVP limitation, not a claim of database-level tenant isolation.
- Composite keys prevent cross-tenant relational corruption now and reduce the later RLS migration risk.
- Repository and authorization tests remain release blockers.

## Rejected alternatives

- **Enable ad-hoc RLS outside the contract:** rejected because strict schema verification would report undeclared policies and future migrations could remove or conflict with them.
- **Use session-level `SET` on pooled connections:** rejected because context could leak between requests.
- **Hard-code one organization ID:** rejected because it would require a database redesign.
- **Separate database per organization:** deferred because it adds operational cost and does not match the approved modular-monolith MVP.
