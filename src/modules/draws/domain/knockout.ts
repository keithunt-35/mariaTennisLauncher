import { err, ok, type Result } from "@/lib/shared-kernel";

import { drawError, validateEntryIds, type DrawError } from "./draw-error";
import {
  createSeededRandom,
  shuffle,
  type RandomSource,
} from "./seeded-random";

export type KnockoutEntry = Readonly<{ id: string; seed?: number }>;

export type Participant =
  | Readonly<{
      kind: "entry";
      entryId: string;
      seed?: number;
      /** True when the entry reached this slot through a bye, not a match. */
      advancedByBye?: boolean;
    }>
  | Readonly<{ kind: "winner"; matchId: string }>
  | Readonly<{ kind: "loser"; matchId: string }>;

export type KnockoutMatch = Readonly<{
  id: string;
  /** Number across the whole draw, counting played matches only. */
  number: number;
  round: number;
  roundName: string;
  a: Participant;
  b: Participant;
  isThirdPlace: boolean;
}>;

export type KnockoutRound = Readonly<{
  round: number;
  name: string;
  matches: readonly KnockoutMatch[];
}>;

export type KnockoutDraw = Readonly<{
  size: number;
  byes: number;
  entryCount: number;
  randomSeed: string;
  /** Entry id per bracket position, or null where the position is a bye. */
  slots: readonly (string | null)[];
  rounds: readonly KnockoutRound[];
  thirdPlace?: KnockoutMatch;
  /** Matches that are actually played. Byes are not matches. */
  playedMatchCount: number;
}>;

export type KnockoutRequest = Readonly<{
  entries: readonly KnockoutEntry[];
  randomSeed: string;
  thirdPlacePlayoff?: boolean;
}>;

export function bracketSize(entryCount: number): number {
  let size = 2;
  while (size < entryCount) size *= 2;
  return size;
}

/** Seed rank occupying each bracket position in a standard seeded draw. */
export function standardSeedOrder(size: number): readonly number[] {
  let order = [1];
  while (order.length < size) {
    const next = order.length * 2;
    order = order.flatMap((seed, index) =>
      index % 2 === 0 ? [seed, next + 1 - seed] : [next + 1 - seed, seed],
    );
  }
  return order;
}

function roundName(entrantsInRound: number): string {
  if (entrantsInRound === 2) return "Final";
  if (entrantsInRound === 4) return "Semifinals";
  if (entrantsInRound === 8) return "Quarterfinals";
  return `Round of ${entrantsInRound}`;
}

/** Ranks that share a placement band: 1, 2, 3-4, 5-8, 9-16, and so on. */
function bandOf(rank: number): readonly [number, number] {
  if (rank <= 2) return [rank, rank];
  let upper = 4;
  while (upper < rank) upper *= 2;
  return [upper / 2 + 1, upper];
}

function validateSeeds(entries: readonly KnockoutEntry[]): DrawError | null {
  const seeds = entries
    .map((entry) => entry.seed)
    .filter((seed): seed is number => seed !== undefined)
    .sort((left, right) => left - right);

  const contiguous = seeds.every((seed, index) => seed === index + 1);
  if (!contiguous || seeds.some((seed) => !Number.isInteger(seed))) {
    return drawError(
      "INVALID_SEEDS",
      "Seeds must be unique whole numbers starting at 1 with no gaps.",
    );
  }
  return null;
}

/**
 * Places entries into bracket positions. Seed 1 is first, seed 2 last, and
 * each later seed band is shuffled within its own quarter/eighth positions.
 * Higher seeds receive byes first. Unseeded entries are drawn at random.
 */
function placeEntries(
  entries: readonly KnockoutEntry[],
  size: number,
  random: RandomSource,
): (string | null)[] {
  const count = entries.length;
  const byes = size - count;
  const rankAt = standardSeedOrder(size);
  const positionOfRank = new Map<number, number>();
  rankAt.forEach((rank, position) => positionOfRank.set(rank, position));

  const slots: (string | null)[] = Array.from({ length: size }, () => null);
  const taken = new Set<number>();

  const seeded = entries
    .filter((entry) => entry.seed !== undefined)
    .sort((left, right) => (left.seed ?? 0) - (right.seed ?? 0));

  const bands = new Map<string, KnockoutEntry[]>();
  for (const entry of seeded) {
    const [low, high] = bandOf(entry.seed as number);
    const key = `${low}-${high}`;
    bands.set(key, [...(bands.get(key) ?? []), entry]);
  }

  for (const [key, members] of bands) {
    const [low, high] = key.split("-").map(Number) as [number, number];
    const positions: number[] = [];
    for (let rank = low; rank <= Math.min(high, count); rank += 1) {
      positions.push(positionOfRank.get(rank) as number);
    }
    // A position has a bye when its first-round partner rank exceeds the entry count.
    const hasBye = (position: number) => (rankAt[position] as number) <= byes;
    const withBye = shuffle(positions.filter(hasBye), random);
    const withoutBye = shuffle(
      positions.filter((position) => !hasBye(position)),
      random,
    );
    const pool = [...withBye, ...withoutBye];

    members.forEach((entry, index) => {
      const position = pool[index] as number;
      slots[position] = entry.id;
      taken.add(position);
    });
  }

  const openPositions: number[] = [];
  for (let position = 0; position < size; position += 1) {
    if ((rankAt[position] as number) <= count && !taken.has(position)) {
      openPositions.push(position);
    }
  }
  const unseeded = shuffle(
    entries.filter((entry) => entry.seed === undefined),
    random,
  );
  openPositions.forEach((position, index) => {
    slots[position] = (unseeded[index] as KnockoutEntry).id;
  });

  return slots;
}

export function generateKnockoutDraw(
  request: KnockoutRequest,
): Result<KnockoutDraw, DrawError> {
  const ids = request.entries.map((entry) => entry.id);
  const invalid = validateEntryIds(ids);
  if (invalid) return err(invalid);
  if (ids.length < 2) {
    return err(
      drawError(
        "TOO_FEW_ENTRIES",
        "A knockout draw needs at least two entries.",
      ),
    );
  }
  const badSeeds = validateSeeds(request.entries);
  if (badSeeds) return err(badSeeds);

  const size = bracketSize(ids.length);
  const random = createSeededRandom(request.randomSeed);
  const slots = placeEntries(request.entries, size, random);
  const seedOf = new Map(
    request.entries.map((entry) => [entry.id, entry.seed]),
  );

  const entryParticipant = (
    entryId: string,
    advancedByBye: boolean,
  ): Participant => {
    const seed = seedOf.get(entryId);
    return {
      kind: "entry",
      entryId,
      ...(seed !== undefined ? { seed } : {}),
      ...(advancedByBye ? { advancedByBye: true } : {}),
    };
  };

  const rounds: KnockoutRound[] = [];
  let matchNumber = 0;
  let current: Participant[] = [];

  // Round 1: a pair with a bye produces no match; the entry simply advances.
  const firstRoundMatches: KnockoutMatch[] = [];
  for (let index = 0; index < size; index += 2) {
    const first = slots[index] ?? null;
    const second = slots[index + 1] ?? null;
    if (first !== null && second !== null) {
      matchNumber += 1;
      const match: KnockoutMatch = {
        id: `M${matchNumber}`,
        number: matchNumber,
        round: 1,
        roundName: roundName(size),
        a: entryParticipant(first, false),
        b: entryParticipant(second, false),
        isThirdPlace: false,
      };
      firstRoundMatches.push(match);
      current.push({ kind: "winner", matchId: match.id });
    } else {
      current.push(entryParticipant((first ?? second) as string, true));
    }
  }
  rounds.push({ round: 1, name: roundName(size), matches: firstRoundMatches });

  let round = 1;
  while (current.length > 1) {
    round += 1;
    const entrants = current.length;
    const matches: KnockoutMatch[] = [];
    const next: Participant[] = [];
    for (let index = 0; index < current.length; index += 2) {
      matchNumber += 1;
      const match: KnockoutMatch = {
        id: `M${matchNumber}`,
        number: matchNumber,
        round,
        roundName: roundName(entrants),
        a: current[index] as Participant,
        b: current[index + 1] as Participant,
        isThirdPlace: false,
      };
      matches.push(match);
      next.push({ kind: "winner", matchId: match.id });
    }
    rounds.push({ round, name: roundName(entrants), matches });
    current = next;
  }

  let thirdPlace: KnockoutMatch | undefined;
  if (request.thirdPlacePlayoff) {
    const semifinals = rounds[rounds.length - 2]?.matches ?? [];
    if (semifinals.length !== 2) {
      return err(
        drawError(
          "THIRD_PLACE_UNAVAILABLE",
          "A third-place playoff needs two played semifinals.",
        ),
      );
    }
    matchNumber += 1;
    thirdPlace = {
      id: `M${matchNumber}`,
      number: matchNumber,
      round,
      roundName: "Third place",
      a: { kind: "loser", matchId: (semifinals[0] as KnockoutMatch).id },
      b: { kind: "loser", matchId: (semifinals[1] as KnockoutMatch).id },
      isThirdPlace: true,
    };
  }

  return ok({
    size,
    byes: size - ids.length,
    entryCount: ids.length,
    randomSeed: request.randomSeed,
    slots,
    rounds,
    ...(thirdPlace ? { thirdPlace } : {}),
    playedMatchCount: matchNumber,
  });
}

export type ResolvedMatch = Readonly<{
  a?: string;
  b?: string;
  winner?: string;
  loser?: string;
}>;

export type ResolvedKnockout = Readonly<{
  matches: Readonly<Record<string, ResolvedMatch>>;
  champion?: string;
  runnerUp?: string;
  thirdPlace?: string;
  /** Results that name a winner who is not a participant of that match. */
  invalid: readonly string[];
}>;

/** Applies approved winners through the bracket to find who plays whom. */
export function resolveKnockout(
  draw: KnockoutDraw,
  winners: Readonly<Record<string, string>>,
): ResolvedKnockout {
  const matches: Record<string, ResolvedMatch> = {};
  const invalid: string[] = [];

  const entryOf = (participant: Participant): string | undefined => {
    if (participant.kind === "entry") return participant.entryId;
    const source = matches[participant.matchId];
    return participant.kind === "winner" ? source?.winner : source?.loser;
  };

  const all = [
    ...draw.rounds.flatMap((round) => round.matches),
    ...(draw.thirdPlace ? [draw.thirdPlace] : []),
  ];

  for (const match of all) {
    const a = entryOf(match.a);
    const b = entryOf(match.b);
    const claimed = winners[match.id];
    let winner: string | undefined;
    let loser: string | undefined;

    if (claimed !== undefined) {
      if (
        a !== undefined &&
        b !== undefined &&
        (claimed === a || claimed === b)
      ) {
        winner = claimed;
        loser = claimed === a ? b : a;
      } else {
        invalid.push(match.id);
      }
    }
    matches[match.id] = {
      ...(a !== undefined ? { a } : {}),
      ...(b !== undefined ? { b } : {}),
      ...(winner !== undefined ? { winner } : {}),
      ...(loser !== undefined ? { loser } : {}),
    };
  }

  const finalMatch = draw.rounds[draw.rounds.length - 1]?.matches[0];
  const final = finalMatch ? matches[finalMatch.id] : undefined;
  const third = draw.thirdPlace ? matches[draw.thirdPlace.id] : undefined;

  return {
    matches,
    ...(final?.winner ? { champion: final.winner } : {}),
    ...(final?.loser ? { runnerUp: final.loser } : {}),
    ...(third?.winner ? { thirdPlace: third.winner } : {}),
    invalid,
  };
}
