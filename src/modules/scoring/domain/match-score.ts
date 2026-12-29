import type { MatchFormat, SetRules } from "./formats";

export type SetScore =
  | Readonly<{
      kind: "set";
      games: readonly [number, number];
      tiebreak?: readonly [number, number];
    }>
  | Readonly<{ kind: "matchTiebreak"; points: readonly [number, number] }>;

export type Side = "A" | "B";
export type MatchScoreStatus = "complete" | "incomplete" | "invalid";
export type MatchScoreResult = Readonly<{
  status: MatchScoreStatus;
  winner: Side | null;
  setsWon: readonly [number, number];
  gamesWon: readonly [number, number];
  errors: readonly string[];
}>;

type Verdict = "complete" | "inProgress" | "invalid";

const isCount = (n: number) => Number.isInteger(n) && n >= 0;

/** Race to `target`, win by two. */
function pointRace(p: readonly [number, number], target: number): Verdict {
  const [a, b] = p;
  if (!isCount(a) || !isCount(b)) return "invalid";
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  if (hi < target) return "inProgress";
  if (hi === target) return lo <= target - 2 ? "complete" : "inProgress";
  return hi - lo === 2 ? "complete" : hi - lo < 2 ? "inProgress" : "invalid";
}

function judgeSet(
  rules: SetRules,
  s: Extract<SetScore, { kind: "set" }>,
): Verdict {
  const [a, b] = s.games;
  if (!isCount(a) || !isCount(b)) return "invalid";
  const g = rules.gamesToWin;
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  const hasTb = s.tiebreak !== undefined;
  if (!rules.tiebreak) {
    if (hasTb) return "invalid";
    if (hi < g) return "inProgress";
    if (hi === g) return lo <= g - 2 ? "complete" : "inProgress";
    return hi - lo === 2 ? "complete" : hi - lo < 2 ? "inProgress" : "invalid";
  }
  if (hi > g + 1) return "invalid";
  if (hi === g + 1) {
    if (lo === g) {
      if (!hasTb) return "invalid";
      return pointRace(s.tiebreak!, rules.tiebreakTarget) === "complete" &&
        s.tiebreak![0] > s.tiebreak![1] === a > b
        ? "complete"
        : "invalid";
    }
    return lo === g - 1 && !hasTb ? "complete" : "invalid";
  }
  if (hasTb) {
    // Tiebreak in progress is only possible at g-g.
    return a === g &&
      b === g &&
      isCount(s.tiebreak![0]) &&
      isCount(s.tiebreak![1])
      ? "inProgress"
      : "invalid";
  }
  if (hi === g) return lo <= g - 2 ? "complete" : "inProgress";
  return "inProgress";
}

function judgeMatchTiebreak(
  target: number,
  points: readonly [number, number],
): Verdict {
  return pointRace(points, target);
}

/** Validates a sequence of set scores against a format and derives the winner. */
export function validateMatchScore(
  format: MatchFormat,
  sets: readonly SetScore[],
): MatchScoreResult {
  let won: [number, number] = [0, 0];
  let games: [number, number] = [0, 0];
  const errors: string[] = [];
  let status: MatchScoreStatus = "incomplete";
  let winner: Side | null = null;

  const fail = (msg: string): MatchScoreResult => ({
    status: "invalid",
    winner: null,
    setsWon: won,
    gamesWon: games,
    errors: [...errors, msg],
  });

  for (let i = 0; i < sets.length; i++) {
    const s = sets[i]!;
    if (winner)
      return fail(`Set ${i + 1} was played after the match was decided.`);
    const isDecider =
      format.decider === "matchTiebreak" &&
      format.setsToWin > 1 &&
      won[0] === format.setsToWin - 1 &&
      won[1] === format.setsToWin - 1;
    const isTiebreakOnly =
      format.decider === "matchTiebreak" && format.setsToWin === 1;
    const expectsMatchTb = isDecider || isTiebreakOnly;
    if (expectsMatchTb !== (s.kind === "matchTiebreak")) {
      return fail(
        expectsMatchTb
          ? `Set ${i + 1} must be a match tiebreak.`
          : `Set ${i + 1} must be an ordinary set.`,
      );
    }
    const verdict =
      s.kind === "set"
        ? judgeSet(format.set, s)
        : judgeMatchTiebreak(format.matchTiebreakTarget, s.points);
    if (verdict === "invalid")
      return fail(`Set ${i + 1} has an impossible score.`);
    if (verdict === "inProgress") {
      if (i !== sets.length - 1)
        return fail(`Set ${i + 1} is unfinished but later sets exist.`);
      if (s.kind === "set")
        games = [games[0] + s.games[0], games[1] + s.games[1]];
      return {
        status: "incomplete",
        winner: null,
        setsWon: won,
        gamesWon: games,
        errors,
      };
    }
    const [a, b] = s.kind === "set" ? s.games : s.points;
    if (s.kind === "set") games = [games[0] + a, games[1] + b];
    const idx = a > b ? 0 : 1;
    won = idx === 0 ? [won[0] + 1, won[1]] : [won[0], won[1] + 1];
    if (won[idx]! >= format.setsToWin) {
      winner = idx === 0 ? "A" : "B";
      status = "complete";
    }
  }
  return { status, winner, setsWon: won, gamesWon: games, errors };
}
