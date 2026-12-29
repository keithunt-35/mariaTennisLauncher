export type GamePointState = Readonly<{
  a: number;
  b: number;
  noAd: boolean;
  winner: "A" | "B" | null;
}>;

export function newGame(noAd = false): GamePointState {
  return { a: 0, b: 0, noAd, winner: null };
}

/** Awards a point. Raw counts are kept; display is derived. */
export function awardPoint(
  state: GamePointState,
  side: "A" | "B",
): GamePointState {
  if (state.winner) throw new Error("Game is already finished.");
  const a = state.a + (side === "A" ? 1 : 0);
  const b = state.b + (side === "B" ? 1 : 0);
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  const done = state.noAd ? hi >= 4 : hi >= 4 && hi - lo >= 2;
  const winner = done ? (a > b ? "A" : "B") : null;
  return { a, b, noAd: state.noAd, winner };
}

const LABELS = ["0", "15", "30", "40"];

/** Human-readable score, e.g. "30-15", "Deuce", "Ad A", "Game A". */
export function displayGame(state: GamePointState): string {
  if (state.winner) return `Game ${state.winner}`;
  const { a, b } = state;
  if (a >= 3 && b >= 3) {
    if (state.noAd) return "Deciding point";
    if (a === b) return "Deuce";
    return a > b ? "Ad A" : "Ad B";
  }
  return `${LABELS[a]}-${LABELS[b]}`;
}
