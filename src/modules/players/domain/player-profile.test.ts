import { describe, expect, it } from "vitest";

import { entityId } from "@/lib/shared-kernel";

import {
  findDuplicatePlayers,
  toPublicPlayerProfile,
  type PlayerIdentity,
} from "./player-profile";

const player: PlayerIdentity = {
  id: entityId<"PlayerProfile">("player-1"),
  firstName: "Maria",
  lastName: "Nayiga",
  email: "maria@example.test",
  phone: "+256 700 123 456",
  dateOfBirth: "2000-01-01",
  club: "Kampala Tennis Club",
  countryCode: "UG",
  biography: "Competitive club player",
  photographPath: "/players/maria.jpg",
  isPublic: true,
  privacy: {
    showClub: true,
    showCountry: false,
    showBiography: false,
    showPhotograph: true,
  },
};

describe("player profile domain", () => {
  it("finds exact duplicates using normalized private identifiers", () => {
    const matches = findDuplicatePlayers(
      {
        firstName: "Different",
        lastName: "Name",
        email: " MARIA@EXAMPLE.TEST ",
        phone: "+256-700-123-456",
      },
      [player],
    );

    expect(matches).toEqual([
      {
        playerId: "player-1",
        confidence: "exact",
        reasons: ["email", "phone"],
      },
    ]);
  });

  it("flags matching name and birth date as probable", () => {
    expect(
      findDuplicatePlayers(
        {
          firstName: "  MARIA ",
          lastName: "Nayiga",
          dateOfBirth: "2000-01-01",
        },
        [player],
      ),
    ).toMatchObject([{ confidence: "probable" }]);
  });

  it("allows only explicitly public profile fields", () => {
    const publicProfile = toPublicPlayerProfile(player);

    expect(publicProfile).toEqual({
      id: "player-1",
      displayName: "Maria Nayiga",
      club: "Kampala Tennis Club",
      photographPath: "/players/maria.jpg",
    });
    expect(JSON.stringify(publicProfile)).not.toContain("maria@example.test");
    expect(JSON.stringify(publicProfile)).not.toContain("256");
    expect(JSON.stringify(publicProfile)).not.toContain("Competitive");
  });

  it("returns no projection for a private profile", () => {
    expect(toPublicPlayerProfile({ ...player, isPublic: false })).toBeNull();
  });
});
