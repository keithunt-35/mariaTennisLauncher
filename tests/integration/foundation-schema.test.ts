import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { db } from "@/prisma/db";

class IntentionalRollback extends Error {}

describe("foundation database contract", () => {
  it("persists tenant-scoped identity records and rejects cross-tenant links", async () => {
    const suffix = randomUUID();
    const organizationOneSlug = `organization-one-${suffix}`;

    await expect(
      db.transaction(async (tx) => {
        const organizationOne = await tx.orm.public.Organization.create({
          name: "Integration Organization One",
          slug: organizationOneSlug,
        });
        const organizationTwo = await tx.orm.public.Organization.create({
          name: "Integration Organization Two",
          slug: `organization-two-${suffix}`,
        });
        const user = await tx.orm.public.User.create({
          email: `player-${suffix}@example.test`,
          normalizedEmail: `player-${suffix}@example.test`,
          firstName: "Integration",
          lastName: "Player",
        });
        const membership = await tx.orm.public.OrganizationMembership.create({
          organizationId: organizationOne.id,
          userId: user.id,
          status: "active",
        });
        const roleInOtherOrganization = await tx.orm.public.Role.create({
          organizationId: organizationTwo.id,
          code: "tournament-admin",
          name: "Tournament Administrator",
        });

        await expect(
          tx.transaction((inner) =>
            inner.orm.public.MembershipRole.create({
              organizationId: organizationOne.id,
              membershipId: membership.id,
              roleId: roleInOtherOrganization.id,
            }),
          ),
        ).rejects.toBeDefined();

        await expect(
          tx.transaction((inner) =>
            inner.orm.public.Tournament.create({
              organizationId: organizationOne.id,
              name: "Invalid Date Tournament",
              slug: `invalid-date-${suffix}`,
              startDate: new Date("2027-01-10T00:00:00.000Z"),
              endDate: new Date("2027-01-09T00:00:00.000Z"),
            }),
          ),
        ).rejects.toBeDefined();

        const storedMembership =
          await tx.orm.public.OrganizationMembership.where({
            organizationId: organizationOne.id,
            id: membership.id,
          }).first();

        expect(storedMembership?.status).toBe("active");
        throw new IntentionalRollback("rollback integration fixture");
      }),
    ).rejects.toBeInstanceOf(IntentionalRollback);

    const rolledBackOrganization = await db.orm.public.Organization.where({
      slug: organizationOneSlug,
    }).first();
    expect(rolledBackOrganization).toBeNull();
  });
});
