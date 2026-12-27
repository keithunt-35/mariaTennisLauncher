import type { EntityId } from "@/lib/shared-kernel";

export type PlayerProfileId = EntityId<"PlayerProfile">;

export type PlayerPrivacy = Readonly<{
  showClub: boolean;
  showCountry: boolean;
  showBiography: boolean;
  showPhotograph: boolean;
}>;

export type PlayerIdentity = Readonly<{
  id: PlayerProfileId;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  club?: string;
  countryCode?: string;
  biography?: string;
  photographPath?: string;
  isPublic: boolean;
  privacy: PlayerPrivacy;
}>;

export type PublicPlayerProfile = Readonly<{
  id: PlayerProfileId;
  displayName: string;
  club?: string;
  countryCode?: string;
  biography?: string;
  photographPath?: string;
}>;

export type DuplicateCandidate = Readonly<{
  playerId: PlayerProfileId;
  confidence: "exact" | "probable";
  reasons: readonly ("email" | "phone" | "name-and-birth-date")[];
}>;

export function normalizedEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizedPhone(value: string): string {
  const trimmed = value.trim();
  const leadingPlus = trimmed.startsWith("+") ? "+" : "";
  return `${leadingPlus}${trimmed.replace(/\D/g, "")}`;
}

export function normalizedName(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLocaleLowerCase("en");
}

export function findDuplicatePlayers(
  incoming: Omit<PlayerIdentity, "id" | "isPublic" | "privacy">,
  existing: readonly PlayerIdentity[],
): readonly DuplicateCandidate[] {
  const incomingEmail = incoming.email
    ? normalizedEmail(incoming.email)
    : undefined;
  const incomingPhone = incoming.phone
    ? normalizedPhone(incoming.phone)
    : undefined;
  const incomingName = `${normalizedName(incoming.firstName)}|${normalizedName(incoming.lastName)}`;

  return existing.flatMap((player) => {
    const reasons: DuplicateCandidate["reasons"][number][] = [];

    if (
      incomingEmail &&
      player.email &&
      incomingEmail === normalizedEmail(player.email)
    ) {
      reasons.push("email");
    }
    if (
      incomingPhone &&
      player.phone &&
      incomingPhone === normalizedPhone(player.phone)
    ) {
      reasons.push("phone");
    }
    if (
      incoming.dateOfBirth &&
      player.dateOfBirth === incoming.dateOfBirth &&
      incomingName ===
        `${normalizedName(player.firstName)}|${normalizedName(player.lastName)}`
    ) {
      reasons.push("name-and-birth-date");
    }

    return reasons.length === 0
      ? []
      : [
          {
            playerId: player.id,
            confidence:
              reasons.includes("email") || reasons.includes("phone")
                ? "exact"
                : "probable",
            reasons,
          } satisfies DuplicateCandidate,
        ];
  });
}

export function toPublicPlayerProfile(
  player: PlayerIdentity,
): PublicPlayerProfile | null {
  if (!player.isPublic) {
    return null;
  }

  return {
    id: player.id,
    displayName: `${player.firstName} ${player.lastName}`.trim(),
    ...(player.privacy.showClub && player.club ? { club: player.club } : {}),
    ...(player.privacy.showCountry && player.countryCode
      ? { countryCode: player.countryCode }
      : {}),
    ...(player.privacy.showBiography && player.biography
      ? { biography: player.biography }
      : {}),
    ...(player.privacy.showPhotograph && player.photographPath
      ? { photographPath: player.photographPath }
      : {}),
  };
}
