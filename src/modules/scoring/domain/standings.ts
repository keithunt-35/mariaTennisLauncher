export type StandingsResult = Readonly<{
  matchId: string;
  entryA: string;
  entryB: string;
  winner: string;
  kind:
    "completed" | "walkover" | "retirement" | "default" | "disqualification";
  /** Games per set as [entryA games, entryB games]. Match tiebreaks are passed with `matchTiebreak: true`. */
  sets: readonly Readonly<{
    games: readonly [number, number];
    matchTiebreak?: boolean;
    /** Set stopped before completion (retirement). Games count; the set does not. */
    unfinished?: boolean;
  }>[];
}>;

export type TieBreakCriterion =
  | "wins"
  | "headToHead"
  | "setPercentage"
  | "gamePercentage"
  | "setDifference"
  | "gameDifference";

export type StandingsConfig = Readonly<{
  pointsForWin: number;
  pointsForLoss: number;
  /** Ordered criteria applied after total points. */
  tieBreaks: readonly TieBreakCriterion[];
  /** Number of places that qualify (e.g. 2 per group). 0 disables qualification flags. */
  qualifyingPlaces: number;
  /** Whether walkover/default/disqualification results add credited sets and games. Off by default. */
  creditUnplayedSetsAndGames: boolean;
  /** Entry ids in the order an administrator chose for otherwise unresolved ties. */
  adminOrder?: readonly string[];
}>;

export const DEFAULT_STANDINGS_CONFIG: StandingsConfig = {
  pointsForWin: 1,
  pointsForLoss: 0,
  tieBreaks: ["headToHead", "setPercentage", "gamePercentage"],
  qualifyingPlaces: 0,
  creditUnplayedSetsAndGames: false,
};

export type StandingRow = Readonly<{
  entryId: string;
  rank: number;
  played: number;
  won: number;
  lost: number;
  setsWon: number;
  setsLost: number;
  gamesWon: number;
  gamesLost: number;
  points: number;
  /** Tied with another row after every criterion. Shares the rank. */
  unresolvedTie: boolean;
  requiresReview: boolean;
  resolvedByAdmin: boolean;
  qualification: "qualified" | "eliminated" | "undecided" | "none";
}>;

export class StandingsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StandingsError";
  }
}

type Stats = {
  entryId: string;
  played: number;
  won: number;
  lost: number;
  setsWon: number;
  setsLost: number;
  gamesWon: number;
  gamesLost: number;
  points: number;
};

/** Fraction compare without floats. Zero-denominator counts as 0. */
function cmpFraction(an: number, ad: number, bn: number, bd: number): number {
  const [n1, d1] = ad === 0 ? [0, 1] : [an, ad];
  const [n2, d2] = bd === 0 ? [0, 1] : [bn, bd];
  return n1 * d2 - n2 * d1;
}

/** Computes ranked standings from approved results only. */
export function computeStandings(
  entryIds: readonly string[],
  results: readonly StandingsResult[],
  config: StandingsConfig = DEFAULT_STANDINGS_CONFIG,
): StandingRow[] {
  const stats = new Map<string, Stats>();
  for (const id of entryIds) {
    if (stats.has(id)) throw new StandingsError(`Duplicate entry ${id}.`);
    stats.set(id, {
      entryId: id,
      played: 0,
      won: 0,
      lost: 0,
      setsWon: 0,
      setsLost: 0,
      gamesWon: 0,
      gamesLost: 0,
      points: 0,
    });
  }
  const seenMatches = new Set<string>();
  const h2h = new Map<string, number>(); // "winner>loser" -> wins
  for (const r of results) {
    if (seenMatches.has(r.matchId))
      throw new StandingsError(`Match ${r.matchId} appears twice.`);
    seenMatches.add(r.matchId);
    const a = stats.get(r.entryA);
    const b = stats.get(r.entryB);
    if (!a || !b || r.entryA === r.entryB) {
      throw new StandingsError(
        `Match ${r.matchId} references an unknown or repeated entry.`,
      );
    }
    if (r.winner !== r.entryA && r.winner !== r.entryB) {
      throw new StandingsError(
        `Match ${r.matchId} winner is not a participant.`,
      );
    }
    const unplayed =
      r.kind === "walkover" ||
      r.kind === "default" ||
      r.kind === "disqualification";
    const winner = r.winner === r.entryA ? a : b;
    const loser = winner === a ? b : a;
    winner.played++;
    loser.played++;
    winner.won++;
    loser.lost++;
    winner.points += config.pointsForWin;
    loser.points += config.pointsForLoss;
    h2h.set(
      `${winner.entryId}>${loser.entryId}`,
      (h2h.get(`${winner.entryId}>${loser.entryId}`) ?? 0) + 1,
    );
    if (unplayed && !config.creditUnplayedSetsAndGames) continue;
    for (const s of r.sets) {
      const [ga, gb] = s.games;
      if (ga < 0 || gb < 0 || !Number.isInteger(ga) || !Number.isInteger(gb)) {
        throw new StandingsError(
          `Match ${r.matchId} has an invalid set score.`,
        );
      }
      if (ga !== gb && !s.unfinished) {
        const aWins = ga > gb;
        (aWins ? a : b).setsWon++;
        (aWins ? b : a).setsLost++;
      }
      // A match tiebreak counts as one game, never as its raw points.
      if (s.matchTiebreak) {
        if (ga !== gb) {
          (ga > gb ? a : b).gamesWon++;
          (ga > gb ? b : a).gamesLost++;
        }
      } else {
        a.gamesWon += ga;
        a.gamesLost += gb;
        b.gamesWon += gb;
        b.gamesLost += ga;
      }
    }
  }

  const value = (s: Stats, c: TieBreakCriterion): number =>
    c === "wins"
      ? s.won
      : c === "setDifference"
        ? s.setsWon - s.setsLost
        : c === "gameDifference"
          ? s.gamesWon - s.gamesLost
          : 0;

  /** Positive when x ranks above y on criterion c. null when not applicable. */
  const compare = (
    c: TieBreakCriterion,
    x: Stats,
    y: Stats,
    groupSize: number,
  ): number | null => {
    switch (c) {
      case "headToHead":
        if (groupSize !== 2) return null;
        return (
          (h2h.get(`${x.entryId}>${y.entryId}`) ?? 0) -
          (h2h.get(`${y.entryId}>${x.entryId}`) ?? 0)
        );
      case "setPercentage":
        return cmpFraction(
          x.setsWon,
          x.setsWon + x.setsLost,
          y.setsWon,
          y.setsWon + y.setsLost,
        );
      case "gamePercentage":
        return cmpFraction(
          x.gamesWon,
          x.gamesWon + x.gamesLost,
          y.gamesWon,
          y.gamesWon + y.gamesLost,
        );
      default:
        return value(x, c) - value(y, c);
    }
  };

  const sortGroup = (
    group: Stats[],
    criteria: readonly TieBreakCriterion[],
  ): Stats[][] => {
    if (group.length === 1) return [group];
    for (const c of criteria) {
      if (group.length === 2) {
        const d = compare(c, group[0]!, group[1]!, 2);
        if (d === null || d === 0) continue;
        return d > 0 ? [[group[0]!], [group[1]!]] : [[group[1]!], [group[0]!]];
      }
      if (c === "headToHead") continue;
      // Partition by equivalence under the criterion (all comparisons are total preorders).
      const sorted = [...group].sort((x, y) => compare(c, y, x, group.length)!);
      const parts: Stats[][] = [[sorted[0]!]];
      for (const s of sorted.slice(1)) {
        const last = parts[parts.length - 1]!;
        if (compare(c, last[0]!, s, group.length) === 0) last.push(s);
        else parts.push([s]);
      }
      if (parts.length > 1) return parts.flatMap((p) => sortGroup(p, criteria));
    }
    return [group];
  };

  const byPoints = [...stats.values()].sort((x, y) => y.points - x.points);
  const tiers: Stats[][] = [];
  for (const s of byPoints) {
    const last = tiers[tiers.length - 1];
    if (last && last[0]!.points === s.points) last.push(s);
    else tiers.push([s]);
  }
  const groups = tiers.flatMap((t) => sortGroup(t, config.tieBreaks));

  const admin = config.adminOrder ?? [];
  const rows: StandingRow[] = [];
  let position = 0;
  for (const g of groups) {
    const startRank = position + 1;
    let ordered = g;
    let adminResolved = false;
    if (g.length > 1 && g.every((s) => admin.includes(s.entryId))) {
      ordered = [...g].sort(
        (x, y) => admin.indexOf(x.entryId) - admin.indexOf(y.entryId),
      );
      adminResolved = true;
    }
    ordered.forEach((s, i) => {
      const tied = g.length > 1 && !adminResolved;
      rows.push({
        ...s,
        rank: tied ? startRank : startRank + i,
        unresolvedTie: tied,
        requiresReview: tied,
        resolvedByAdmin: adminResolved,
        qualification: "none",
      });
    });
    position += g.length;
  }

  const q = config.qualifyingPlaces;
  if (q <= 0) return rows;
  return rows.map((r) => {
    const tiedAcrossCut =
      r.unresolvedTie &&
      rows.some((o) => o.rank === r.rank && o.entryId !== r.entryId) &&
      r.rank <= q &&
      r.rank + rows.filter((o) => o.rank === r.rank).length - 1 > q;
    const qualification = tiedAcrossCut
      ? "undecided"
      : r.rank <= q
        ? "qualified"
        : "eliminated";
    return {
      ...r,
      qualification,
      requiresReview: r.requiresReview && (tiedAcrossCut || r.requiresReview),
    };
  });
}
