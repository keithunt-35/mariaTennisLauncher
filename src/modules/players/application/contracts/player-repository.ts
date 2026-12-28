import type { EntityId } from "@/lib/shared-kernel";
import type {
  DuplicateCandidate,
  PlayerIdentity,
} from "@/modules/players/domain/player-profile";

export type OrganizationId = EntityId<"Organization">;

export type NewPlayerProfile = Readonly<
  Omit<PlayerIdentity, "id"> & { organizationId: OrganizationId }
>;

export interface PlayerRepository {
  findDuplicates(
    organizationId: OrganizationId,
    candidate: Omit<PlayerIdentity, "id" | "isPublic" | "privacy">,
  ): Promise<readonly DuplicateCandidate[]>;
  create(profile: NewPlayerProfile): Promise<PlayerIdentity>;
  setActive(
    organizationId: OrganizationId,
    playerId: PlayerIdentity["id"],
    active: boolean,
  ): Promise<boolean>;
}
