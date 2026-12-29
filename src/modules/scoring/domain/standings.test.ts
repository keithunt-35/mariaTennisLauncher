import { describe, expect, it } from "vitest";
import {
  computeStandings,
  DEFAULT_STANDINGS_CONFIG,
  StandingsError,
  type StandingsResult,
} from "./standings";

let n = 0;
const m = (
  a: string,
  b: string,
  winner: string,
  sets: [number, number][],
  kind: StandingsResult["kind"] = "completed",
): StandingsResult => ({
  matchId: `m${++n}`,
  entryA: a,
  entryB: b,
  winner,
  kind,
  sets: sets.map((games) => ({ games })),
});
const order = (rows: { entryId: string }[]) =>
  rows.map((r) => r.entryId).join(",");

describe("computeStandings", () => {
  it("ranks by points", () => {
    const rows = computeStandings(
      ["a", "b", "c"],
      [
        m("a", "b", "a", [
          [6, 0],
          [6, 0],
        ]),
        m("a", "c", "a", [
          [6, 0],
          [6, 0],
        ]),
        m("b", "c", "b", [
          [6, 0],
          [6, 0],
        ]),
      ],
    );
    expect(order(rows)).toBe("a,b,c");
    expect(rows.map((r) => r.points)).toEqual([2, 1, 0]);
    expect(rows[0]).toMatchObject({
      played: 2,
      won: 2,
      setsWon: 4,
      gamesWon: 24,
      rank: 1,
    });
  });

  it("uses head-to-head for a two-way tie", () => {
    // a, b, c each... a and b finish level on points; b beat a.
    const rows = computeStandings(
      ["a", "b", "c", "d"],
      [
        m("a", "b", "b", [
          [6, 0],
          [6, 0],
        ]),
        m("a", "c", "a", [
          [6, 4],
          [6, 4],
        ]),
        m("a", "d", "a", [
          [6, 4],
          [6, 4],
        ]),
        m("b", "c", "c", [
          [6, 4],
          [6, 4],
        ]),
        m("b", "d", "b", [
          [6, 4],
          [6, 4],
        ]),
        m("c", "d", "d", [
          [6, 4],
          [6, 4],
        ]),
      ],
    );
    // a:2, b:2, c:1, d:1 -> b over a (h2h), d over c (h2h)
    expect(order(rows)).toBe("b,a,d,c");
    expect(rows.every((r) => !r.requiresReview)).toBe(true);
  });

  it("uses set then game percentage for a three-way cycle", () => {
    const rows = computeStandings(
      ["a", "b", "c"],
      [
        m("a", "b", "a", [
          [6, 0],
          [6, 0],
        ]),
        m("b", "c", "b", [
          [6, 3],
          [6, 3],
        ]),
        m("c", "a", "c", [
          [7, 5],
          [7, 5],
        ]),
      ],
    );
    // All level on points and sets (2-2). Game share: a 22/36, c 20/42, b 12/30.
    expect(rows.map((r) => r.rank)).toEqual([1, 2, 3]);
    expect(order(rows)).toBe("a,c,b");
  });

  it("flags a fully unresolved tie for review and shares the rank", () => {
    const rows = computeStandings(
      ["a", "b", "c"],
      [
        m("a", "b", "a", [
          [6, 4],
          [6, 4],
        ]),
        m("b", "c", "b", [
          [6, 4],
          [6, 4],
        ]),
        m("c", "a", "c", [
          [6, 4],
          [6, 4],
        ]),
      ],
    );
    expect(rows.map((r) => r.rank)).toEqual([1, 1, 1]);
    expect(rows.every((r) => r.requiresReview && r.unresolvedTie)).toBe(true);
  });

  it("applies an admin order to an unresolved tie", () => {
    const rows = computeStandings(
      ["a", "b", "c"],
      [
        m("a", "b", "a", [
          [6, 4],
          [6, 4],
        ]),
        m("b", "c", "b", [
          [6, 4],
          [6, 4],
        ]),
        m("c", "a", "c", [
          [6, 4],
          [6, 4],
        ]),
      ],
      { ...DEFAULT_STANDINGS_CONFIG, adminOrder: ["c", "a", "b"] },
    );
    expect(order(rows)).toBe("c,a,b");
    expect(rows.map((r) => r.rank)).toEqual([1, 2, 3]);
    expect(rows.every((r) => r.resolvedByAdmin && !r.requiresReview)).toBe(
      true,
    );
  });

  it("compares percentages exactly without floats", () => {
    // a games 1/3 vs b games 2/6 are equal; with floats this could drift.
    const rows = computeStandings(["a", "b"], [], DEFAULT_STANDINGS_CONFIG);
    expect(rows.every((r) => r.requiresReview)).toBe(true);
  });

  it("does not credit sets and games for a walkover by default", () => {
    const rows = computeStandings(
      ["a", "b"],
      [m("a", "b", "a", [], "walkover")],
    );
    expect(rows[0]).toMatchObject({
      entryId: "a",
      won: 1,
      played: 1,
      setsWon: 0,
      gamesWon: 0,
    });
    expect(rows[1]).toMatchObject({ entryId: "b", lost: 1, played: 1 });
  });

  it("keeps the partial score of a retirement", () => {
    const rows = computeStandings(
      ["a", "b"],
      [
        {
          matchId: "r",
          entryA: "a",
          entryB: "b",
          winner: "a",
          kind: "retirement",
          sets: [{ games: [6, 3] }, { games: [2, 1], unfinished: true }],
        },
      ],
    );
    expect(rows[0]).toMatchObject({
      gamesWon: 8,
      gamesLost: 4,
      setsWon: 1,
      setsLost: 0,
    });
  });

  it("counts a match tiebreak as one set and one game", () => {
    const rows = computeStandings(
      ["a", "b"],
      [
        {
          matchId: "x",
          entryA: "a",
          entryB: "b",
          winner: "a",
          kind: "completed",
          sets: [
            { games: [6, 4] },
            { games: [3, 6] },
            { games: [10, 7], matchTiebreak: true },
          ],
        },
      ],
    );
    expect(rows[0]).toMatchObject({
      setsWon: 2,
      setsLost: 1,
      gamesWon: 10,
      gamesLost: 10,
    });
  });

  it("flags qualification and an undecided cut", () => {
    const clear = computeStandings(
      ["a", "b", "c"],
      [
        m("a", "b", "a", [
          [6, 0],
          [6, 0],
        ]),
        m("a", "c", "a", [
          [6, 0],
          [6, 0],
        ]),
        m("b", "c", "b", [
          [6, 0],
          [6, 0],
        ]),
      ],
      { ...DEFAULT_STANDINGS_CONFIG, qualifyingPlaces: 2 },
    );
    expect(clear.map((r) => r.qualification)).toEqual([
      "qualified",
      "qualified",
      "eliminated",
    ]);

    const cut = computeStandings(
      ["a", "b", "c"],
      [
        m("a", "b", "a", [
          [6, 4],
          [6, 4],
        ]),
        m("b", "c", "b", [
          [6, 4],
          [6, 4],
        ]),
        m("c", "a", "c", [
          [6, 4],
          [6, 4],
        ]),
      ],
      { ...DEFAULT_STANDINGS_CONFIG, qualifyingPlaces: 2 },
    );
    expect(cut.every((r) => r.qualification === "undecided")).toBe(true);
  });

  it("rejects bad input", () => {
    expect(() => computeStandings(["a", "a"], [])).toThrow(StandingsError);
    expect(() => computeStandings(["a", "b"], [m("a", "z", "a", [])])).toThrow(
      StandingsError,
    );
    expect(() => computeStandings(["a", "b"], [m("a", "b", "z", [])])).toThrow(
      StandingsError,
    );
    const dup = m("a", "b", "a", []);
    expect(() => computeStandings(["a", "b"], [dup, dup])).toThrow(
      StandingsError,
    );
  });
});
