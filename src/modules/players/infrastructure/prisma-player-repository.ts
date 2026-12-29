import { entityId } from "@/lib/shared-kernel";
import type {
  NewPlayerProfile,
  OrganizationId,
  PlayerRepository,
} from "@/modules/players/application/contracts/player-repository";
import {
  findDuplicatePlayers,
  type PlayerIdentity,
  type PlayerPrivacy,
} from "@/modules/players/domain/player-profile";
import { db } from "@/prisma/db";

const privateByDefault: PlayerPrivacy = {
  showClub: false,
  showCountry: false,
  showBiography: false,
  showPhotograph: false,
};

export class PrismaPlayerRepository implements PlayerRepository {
  async findDuplicates(
    organizationId: OrganizationId,
    candidate: Omit<PlayerIdentity, "id" | "isPublic" | "privacy">,
  ) {
    const rows = await db.orm.public.PlayerProfile.where({
      organizationId,
    }).all();

    return findDuplicatePlayers(candidate, rows.map(toDomainPlayer));
  }

  async create(profile: NewPlayerProfile): Promise<PlayerIdentity> {
    const row = await db.orm.public.PlayerProfile.create({
      organizationId: profile.organizationId,
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: profile.email ?? null,
      normalizedEmail: profile.email ?? null,
      phone: profile.phone ?? null,
      dateOfBirth: profile.dateOfBirth ?? null,
      countryCode: profile.countryCode ?? null,
      biography: profile.biography ?? null,
      photographPath: profile.photographPath ?? null,
      isPublic: profile.isPublic,
      privacySettings: profile.privacy,
    });

    return toDomainPlayer(row);
  }

  async setActive(
    organizationId: OrganizationId,
    playerId: PlayerIdentity["id"],
    active: boolean,
  ): Promise<boolean> {
    const row = await db.orm.public.PlayerProfile.where({
      organizationId,
      id: playerId,
    }).updateFirst({ isActive: active });

    return row !== null;
  }
}

function toDomainPlayer(row: {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  dateOfBirth: string | null;
  countryCode: string | null;
  biography: string | null;
  photographPath: string | null;
  isPublic: boolean;
  privacySettings: unknown;
}): PlayerIdentity {
  return {
    id: entityId<"PlayerProfile">(row.id),
    firstName: row.firstName,
    lastName: row.lastName,
    ...(row.email ? { email: row.email } : {}),
    ...(row.phone ? { phone: row.phone } : {}),
    ...(row.dateOfBirth ? { dateOfBirth: row.dateOfBirth } : {}),
    ...(row.countryCode ? { countryCode: row.countryCode } : {}),
    ...(row.biography ? { biography: row.biography } : {}),
    ...(row.photographPath ? { photographPath: row.photographPath } : {}),
    isPublic: row.isPublic,
    privacy: parsePrivacy(row.privacySettings),
  };
}

function parsePrivacy(value: unknown): PlayerPrivacy {
  if (typeof value !== "object" || value === null) return privateByDefault;
  const settings = value as Record<string, unknown>;
  return {
    showClub: settings.showClub === true,
    showCountry: settings.showCountry === true,
    showBiography: settings.showBiography === true,
    showPhotograph: settings.showPhotograph === true,
  };
}
