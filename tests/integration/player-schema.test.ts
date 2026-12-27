import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { db } from "@/prisma/db";

class IntentionalRollback extends Error {}

describe("player database contract", () => {
  it("stores offline players and rejects cross-organization roster members", async () => {
    const suffix = randomUUID();

    await expect(
      db.transaction(async (tx) => {
        const firstOrganization = await tx.orm.public.Organization.create({
          name: "Player Schema One",
          slug: `player-schema-one-${suffix}`,
        });
        const secondOrganization = await tx.orm.public.Organization.create({
          name: "Player Schema Two",
          slug: `player-schema-two-${suffix}`,
        });
        const firstPlayer = await tx.orm.public.PlayerProfile.create({
          organizationId: firstOrganization.id,
          firstName: "Offline",
          lastName: "Player",
        });
        const otherPlayer = await tx.orm.public.PlayerProfile.create({
          organizationId: secondOrganization.id,
          firstName: "Other",
          lastName: "Organization",
        });
        const team = await tx.orm.public.Competitor.create({
          organizationId: firstOrganization.id,
          kind: "team",
          displayName: "Integration Team",
        });
        const roster = await tx.orm.public.RosterRevision.create({
          organizationId: firstOrganization.id,
          competitorId: team.id,
          version: 1,
        });

        await tx.orm.public.RosterMember.create({
          organizationId: firstOrganization.id,
          rosterRevisionId: roster.id,
          playerProfileId: firstPlayer.id,
          position: 1,
        });

        await expect(
          tx.transaction((inner) =>
            inner.orm.public.RosterMember.create({
              organizationId: firstOrganization.id,
              rosterRevisionId: roster.id,
              playerProfileId: otherPlayer.id,
              position: 2,
            }),
          ),
        ).rejects.toBeDefined();

        throw new IntentionalRollback("rollback player fixture");
      }),
    ).rejects.toBeInstanceOf(IntentionalRollback);
  });
});
