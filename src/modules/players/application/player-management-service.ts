import { AppError } from "@/lib/application";
import { err, ok, type Result } from "@/lib/shared-kernel";
import type { PlayerIdentity } from "@/modules/players/domain/player-profile";
import {
  normalizedEmail,
  normalizedPhone,
} from "@/modules/players/domain/player-profile";

import type {
  NewPlayerProfile,
  OrganizationId,
  PlayerRepository,
} from "./contracts/player-repository";

export type CreatePlayerCommand = Readonly<{
  organizationId: OrganizationId;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  club?: string;
  countryCode?: string;
  allowPotentialDuplicate?: boolean;
}>;

export class PlayerManagementService {
  constructor(private readonly repository: PlayerRepository) {}

  async createPlayer(
    command: CreatePlayerCommand,
  ): Promise<Result<PlayerIdentity, AppError>> {
    const firstName = command.firstName.trim();
    const lastName = command.lastName.trim();

    if (!firstName || !lastName) {
      return err(
        new AppError({
          code: "VALIDATION_ERROR",
          message: "Player first and last names are required.",
          fieldErrors: {
            ...(!firstName ? { firstName: ["Enter a first name."] } : {}),
            ...(!lastName ? { lastName: ["Enter a last name."] } : {}),
          },
        }),
      );
    }

    const candidate = {
      firstName,
      lastName,
      ...(command.email ? { email: normalizedEmail(command.email) } : {}),
      ...(command.phone ? { phone: normalizedPhone(command.phone) } : {}),
      ...(command.dateOfBirth ? { dateOfBirth: command.dateOfBirth } : {}),
      ...(command.club ? { club: command.club.trim() } : {}),
      ...(command.countryCode
        ? { countryCode: command.countryCode.trim().toUpperCase() }
        : {}),
    };
    const duplicates = await this.repository.findDuplicates(
      command.organizationId,
      candidate,
    );

    if (duplicates.length > 0 && command.allowPotentialDuplicate !== true) {
      return err(
        new AppError({
          code: "STATE_CONFLICT",
          message: `Player creation requires duplicate review: ${duplicates.map((item) => item.playerId).join(", ")}`,
          publicMessage:
            "A possible matching player already exists. Review it before creating another profile.",
        }),
      );
    }

    const profile: NewPlayerProfile = {
      organizationId: command.organizationId,
      ...candidate,
      isPublic: false,
      privacy: {
        showClub: false,
        showCountry: false,
        showBiography: false,
        showPhotograph: false,
      },
    };

    return ok(await this.repository.create(profile));
  }

  async setPlayerActive(
    organizationId: OrganizationId,
    playerId: PlayerIdentity["id"],
    active: boolean,
  ): Promise<Result<true, AppError>> {
    const changed = await this.repository.setActive(
      organizationId,
      playerId,
      active,
    );

    return changed
      ? ok(true)
      : err(
          new AppError({
            code: "NOT_FOUND",
            message: `Player ${playerId} was not found in organization ${organizationId}.`,
          }),
        );
  }
}
