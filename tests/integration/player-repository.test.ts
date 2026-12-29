import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { entityId } from "@/lib/shared-kernel";
import { PlayerManagementService } from "@/modules/players/application/player-management-service";
import { PrismaPlayerRepository } from "@/modules/players/infrastructure/prisma-player-repository";
import { db } from "@/prisma/db";

const suffix = randomUUID();
const slug = `repository-test-${suffix}`;
let organizationId = entityId<"Organization">("pending");
let otherOrganizationId = entityId<"Organization">("pending");

beforeAll(async () => {
  const first = await db.orm.public.Organization.create({
    name: "Repository Test One",
    slug,
  });
  const second = await db.orm.public.Organization.create({
    name: "Repository Test Two",
    slug: `${slug}-other`,
  });
  organizationId = entityId<"Organization">(first.id);
  otherOrganizationId = entityId<"Organization">(second.id);
});

afterAll(async () => {
  for (const id of [organizationId, otherOrganizationId]) {
    await db.orm.public.PlayerProfile.where({ organizationId: id }).deleteAll();
    await db.orm.public.Organization.where({ id }).deleteFirst();
  }
});

describe("PrismaPlayerRepository", () => {
  it("persists private-by-default players and detects duplicates within one organization", async () => {
    const service = new PlayerManagementService(new PrismaPlayerRepository());

    const created = await service.createPlayer({
      organizationId,
      firstName: "Repository",
      lastName: "Player",
      email: `Repo-${suffix}@Example.test`,
      dateOfBirth: "2001-02-03",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.value.isPublic).toBe(false);
    expect(created.value.email).toBe(`repo-${suffix}@example.test`);

    const duplicateByEmail = await service.createPlayer({
      organizationId,
      firstName: "Someone",
      lastName: "Else",
      email: `repo-${suffix}@example.test`,
    });
    expect(duplicateByEmail.ok).toBe(false);

    const duplicateByNameAndBirth = await service.createPlayer({
      organizationId,
      firstName: "repository",
      lastName: "PLAYER",
      dateOfBirth: "2001-02-03",
    });
    expect(duplicateByNameAndBirth.ok).toBe(false);

    const otherOrganization = await service.createPlayer({
      organizationId: otherOrganizationId,
      firstName: "Repository",
      lastName: "Player",
      email: `repo-${suffix}@example.test`,
      dateOfBirth: "2001-02-03",
    });
    expect(otherOrganization.ok).toBe(true);
  });

  it("deactivates only a player inside the requested organization", async () => {
    const repository = new PrismaPlayerRepository();
    const service = new PlayerManagementService(repository);
    const created = await service.createPlayer({
      organizationId,
      firstName: "Scoped",
      lastName: "Deactivation",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const wrongOrganization = await service.setPlayerActive(
      otherOrganizationId,
      created.value.id,
      false,
    );
    expect(wrongOrganization.ok).toBe(false);

    const stillActive = await db.orm.public.PlayerProfile.where({
      organizationId,
      id: created.value.id,
    }).first();
    expect(stillActive?.isActive).toBe(true);

    const rightOrganization = await service.setPlayerActive(
      organizationId,
      created.value.id,
      false,
    );
    expect(rightOrganization.ok).toBe(true);
    const deactivated = await db.orm.public.PlayerProfile.where({
      organizationId,
      id: created.value.id,
    }).first();
    expect(deactivated?.isActive).toBe(false);
  });
});
