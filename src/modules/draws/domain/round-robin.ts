import { err, ok, type Result } from "@/lib/shared-kernel";

import { drawError, validateEntryIds, type DrawError } from "./draw-error";
import { createSeededRandom, shuffle } from "./seeded-random";

export type Fixture = Readonly<{
  round: number;
  /** Sequential number across the whole group, starting at 1. */
  number: number;
  entryA: string;
  entryB: string;
}>;

export type RoundRobinRound = Readonly<{
  round: number;
  fixtures: readonly Fixture[];
  /** The entry with no opponent this round when the group size is odd. */
  resting?: string;
}>;

export type RoundRobinSchedule = Readonly<{
  entryCount: number;
  roundCount: number;
  totalFixtures: number;
  rounds: readonly RoundRobinRound[];
}>;

/**
 * Circle-method round robin. Every pair meets exactly once. An odd group gets
 * a rest round for one entry per round instead of a fake fixture.
 */
export function generateRoundRobin(
  entryIds: readonly string[],
): Result<RoundRobinSchedule, DrawError> {
  const invalid = validateEntryIds(entryIds);
  if (invalid) return err(invalid);
  if (entryIds.length < 2) {
    return err(
      drawError("TOO_FEW_ENTRIES", "A round robin needs at least two entries."),
    );
  }

  const ring: (string | null)[] = [...entryIds];
  if (ring.length % 2 === 1) ring.push(null);
  const size = ring.length;

  const rounds: RoundRobinRound[] = [];
  let fixtureNumber = 0;
  let positions = ring;

  for (let round = 1; round <= size - 1; round += 1) {
    const fixtures: Fixture[] = [];
    let resting: string | undefined;

    for (let index = 0; index < size / 2; index += 1) {
      let first = positions[index] ?? null;
      let second = positions[size - 1 - index] ?? null;

      if (first === null || second === null) {
        resting = (first ?? second) as string;
        continue;
      }
      // Alternate the first board so one entry is not always listed first.
      if (index === 0 && round % 2 === 0) [first, second] = [second, first];

      fixtureNumber += 1;
      fixtures.push({
        round,
        number: fixtureNumber,
        entryA: first,
        entryB: second,
      });
    }

    rounds.push({ round, fixtures, ...(resting ? { resting } : {}) });
    positions = [
      positions[0] ?? null,
      positions[size - 1] ?? null,
      ...positions.slice(1, size - 1),
    ];
  }

  return ok({
    entryCount: entryIds.length,
    roundCount: rounds.length,
    totalFixtures: fixtureNumber,
    rounds,
  });
}

export type GroupEntry = Readonly<{ id: string; seed?: number }>;

export type GroupAllocationRequest = Readonly<{
  entries: readonly GroupEntry[];
  groupCount: number;
  method: "seeded" | "random";
  randomSeed: string;
}>;

/**
 * Splits entries into balanced groups. Seeded allocation snakes the seeds so
 * the top seeds land in different groups. Group sizes differ by at most one.
 */
export function allocateGroups(
  request: GroupAllocationRequest,
): Result<readonly (readonly string[])[], DrawError> {
  const ids = request.entries.map((entry) => entry.id);
  const invalid = validateEntryIds(ids);
  if (invalid) return err(invalid);

  const { groupCount } = request;
  if (
    !Number.isInteger(groupCount) ||
    groupCount < 1 ||
    ids.length < groupCount * 2
  ) {
    return err(
      drawError(
        "INVALID_GROUP_COUNT",
        "Each group needs at least two entries.",
      ),
    );
  }

  const random = createSeededRandom(request.randomSeed);
  let ordered: string[];

  if (request.method === "seeded") {
    const seeded = request.entries
      .filter((entry) => entry.seed !== undefined)
      .sort((left, right) => (left.seed ?? 0) - (right.seed ?? 0));
    const unseeded = request.entries.filter(
      (entry) => entry.seed === undefined,
    );
    ordered = [
      ...seeded.map((entry) => entry.id),
      ...shuffle(unseeded, random).map((entry) => entry.id),
    ];
  } else {
    ordered = shuffle(ids, random);
  }

  const groups: string[][] = Array.from({ length: groupCount }, () => []);
  ordered.forEach((id, index) => {
    const row = Math.floor(index / groupCount);
    const column = index % groupCount;
    const target =
      request.method === "seeded" && row % 2 === 1
        ? groupCount - 1 - column
        : column;
    groups[target]?.push(id);
  });

  return ok(groups);
}

/** Checks an administrator's manual allocation covers every entry exactly once. */
export function validateManualGroups(
  entryIds: readonly string[],
  groups: readonly (readonly string[])[],
): Result<readonly (readonly string[])[], DrawError> {
  const flattened = groups.flat();
  const invalid = validateEntryIds(flattened);
  if (invalid) return err(invalid);

  const expected = new Set(entryIds);
  const matches =
    flattened.length === expected.size &&
    flattened.every((id) => expected.has(id));
  if (!matches) {
    return err(
      drawError(
        "INVALID_MANUAL_GROUPS",
        "Manual groups must contain every entry exactly once.",
      ),
    );
  }
  if (groups.some((group) => group.length < 2)) {
    return err(
      drawError(
        "INVALID_GROUP_COUNT",
        "Each group needs at least two entries.",
      ),
    );
  }
  return ok(groups);
}
