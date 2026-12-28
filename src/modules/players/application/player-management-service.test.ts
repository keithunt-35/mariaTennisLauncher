import { describe, expect, it, vi } from "vitest";

import { entityId } from "@/lib/shared-kernel";
import type { PlayerIdentity } from "@/modules/players/domain/player-profile";

import type { PlayerRepository } from "./contracts/player-repository";
import { PlayerManagementService } from "./player-management-service";

const organizationId = entityId<"Organization">("organization-1");
const createdPlayer: PlayerIdentity = {
  id: entityId<"PlayerProfile">("player-1"),
  firstName: "Maria",
  lastName: "Nayiga",
  isPublic: false,
  privacy: {
    showClub: false,
    showCountry: false,
    showBiography: false,
    showPhotograph: false,
  },
};

function repository(): PlayerRepository {
  return {
    findDuplicates: vi.fn().mockResolvedValue([]),
    create: vi.fn().mockResolvedValue(createdPlayer),
    setActive: vi.fn().mockResolvedValue(true),
  };
}

describe("PlayerManagementService", () => {
  it("validates required names before repository access", async () => {
    const store = repository();
    const result = await new PlayerManagementService(store).createPlayer({
      organizationId,
      firstName: " ",
      lastName: "Nayiga",
    });

    expect(result.ok).toBe(false);
    expect(store.findDuplicates).not.toHaveBeenCalled();
  });

  it("requires an explicit decision when duplicate candidates exist", async () => {
    const store = repository();
    vi.mocked(store.findDuplicates).mockResolvedValue([
      {
        playerId: entityId<"PlayerProfile">("existing-player"),
        confidence: "exact",
        reasons: ["email"],
      },
    ]);
    const service = new PlayerManagementService(store);

    const blocked = await service.createPlayer({
      organizationId,
      firstName: "Maria",
      lastName: "Nayiga",
      email: "MARIA@EXAMPLE.TEST",
    });
    const approved = await service.createPlayer({
      organizationId,
      firstName: "Maria",
      lastName: "Nayiga",
      email: "MARIA@EXAMPLE.TEST",
      allowPotentialDuplicate: true,
    });

    expect(blocked.ok).toBe(false);
    expect(approved.ok).toBe(true);
    expect(store.create).toHaveBeenCalledWith(
      expect.objectContaining({
        organizationId,
        email: "maria@example.test",
        isPublic: false,
      }),
    );
  });

  it("does not deactivate a player from another or missing scope", async () => {
    const store = repository();
    vi.mocked(store.setActive).mockResolvedValue(false);

    const result = await new PlayerManagementService(store).setPlayerActive(
      organizationId,
      createdPlayer.id,
      false,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("NOT_FOUND");
  });
});
