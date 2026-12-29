export type SetRules = Readonly<{
  gamesToWin: number;
  /** When true, a set at gamesToWin-gamesToWin is decided by a tiebreak. Otherwise the set must be won by two games. */
  tiebreak: boolean;
  tiebreakTarget: number;
}>;

export type MatchFormat = Readonly<{
  key: string;
  label: string;
  setsToWin: number;
  set: SetRules;
  /** "matchTiebreak" replaces the last set when sets are level. */
  decider: "set" | "matchTiebreak";
  matchTiebreakTarget: number;
  noAd: boolean;
}>;

const standardSet: SetRules = {
  gamesToWin: 6,
  tiebreak: true,
  tiebreakTarget: 7,
};
const shortSet: SetRules = { gamesToWin: 4, tiebreak: true, tiebreakTarget: 7 };

function format(
  key: string,
  label: string,
  setsToWin: number,
  set: SetRules,
  decider: MatchFormat["decider"] = "set",
  noAd = false,
): MatchFormat {
  return { key, label, setsToWin, set, decider, matchTiebreakTarget: 10, noAd };
}

export const MATCH_FORMATS: Readonly<Record<string, MatchFormat>> = {
  bestOf3: format("bestOf3", "Best of 3 tiebreak sets", 2, standardSet),
  bestOf3MatchTiebreak: format(
    "bestOf3MatchTiebreak",
    "Best of 3, 10-point match tiebreak decider",
    2,
    standardSet,
    "matchTiebreak",
  ),
  bestOf5: format("bestOf5", "Best of 5 tiebreak sets", 3, standardSet),
  oneSet: format("oneSet", "One standard set", 1, standardSet),
  shortSets: format(
    "shortSets",
    "Best of 3 short sets (first to 4)",
    2,
    shortSet,
  ),
  shortSetsMatchTiebreak: format(
    "shortSetsMatchTiebreak",
    "Short sets with match tiebreak decider",
    2,
    shortSet,
    "matchTiebreak",
    true,
  ),
  oneShortSet: format("oneShortSet", "One short set (first to 4)", 1, shortSet),
  proSet8: format("proSet8", "Pro set to 8", 1, {
    gamesToWin: 8,
    tiebreak: true,
    tiebreakTarget: 7,
  }),
  proSet9: format("proSet9", "Pro set to 9", 1, {
    gamesToWin: 9,
    tiebreak: true,
    tiebreakTarget: 7,
  }),
  tiebreakOnly: format(
    "tiebreakOnly",
    "Single 10-point tiebreak",
    1,
    standardSet,
    "matchTiebreak",
  ),
};
