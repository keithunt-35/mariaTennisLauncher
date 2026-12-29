import { describe, expect, it } from "vitest";
import { MATCH_FORMATS } from "./formats";
import { validateMatchScore, type SetScore } from "./match-score";

const set = (a: number, b: number, tb?: [number, number]): SetScore => ({
  kind: "set",
  games: [a, b],
  ...(tb ? { tiebreak: tb } : {}),
});
const mtb = (a: number, b: number): SetScore => ({
  kind: "matchTiebreak",
  points: [a, b],
});
const f = MATCH_FORMATS;

describe("best of 3 standard sets", () => {
  const fmt = f.bestOf3!;
  it("accepts straight sets", () => {
    const r = validateMatchScore(fmt, [set(6, 4), set(6, 0)]);
    expect(r).toMatchObject({
      status: "complete",
      winner: "A",
      setsWon: [2, 0],
      gamesWon: [12, 4],
    });
  });
  it("accepts three sets with 7-5 and 7-6", () => {
    const r = validateMatchScore(fmt, [
      set(6, 4),
      set(5, 7),
      set(7, 6, [7, 5]),
    ]);
    expect(r).toMatchObject({ status: "complete", winner: "A" });
  });
  it.each([
    [8, 6],
    [7, 4],
    [9, 7],
  ])("rejects completed set %i-%i", (a, b) => {
    expect(validateMatchScore(fmt, [set(a, b), set(6, 0)]).status).toBe(
      "invalid",
    );
  });
  it.each([
    [6, 5],
    [6, 6],
    [5, 5],
  ])("treats %i-%i as in progress when last", (a, b) => {
    expect(validateMatchScore(fmt, [set(a, b)]).status).toBe("incomplete");
  });
  it("rejects 7-6 without a tiebreak score", () => {
    expect(validateMatchScore(fmt, [set(7, 6)]).status).toBe("invalid");
  });
  it("requires tiebreak to reach 7 and win by two", () => {
    expect(validateMatchScore(fmt, [set(7, 6, [7, 6])]).status).toBe("invalid");
    expect(validateMatchScore(fmt, [set(7, 6, [6, 4])]).status).toBe("invalid");
    expect(validateMatchScore(fmt, [set(7, 6, [8, 6])]).status).toBe(
      "incomplete",
    );
  });
  it("rejects a tiebreak winner that contradicts the games", () => {
    expect(validateMatchScore(fmt, [set(7, 6, [5, 7])]).status).toBe("invalid");
  });
  it("rejects a tiebreak score on a 6-4 set", () => {
    expect(validateMatchScore(fmt, [set(6, 4, [7, 5])]).status).toBe("invalid");
  });
  it("rejects sets after the match is decided", () => {
    expect(
      validateMatchScore(fmt, [set(6, 0), set(6, 0), set(6, 0)]).status,
    ).toBe("invalid");
  });
  it("is incomplete at one set each", () => {
    expect(validateMatchScore(fmt, [set(6, 4), set(4, 6)])).toMatchObject({
      status: "incomplete",
      winner: null,
    });
  });
  it("rejects an unfinished set followed by another", () => {
    expect(validateMatchScore(fmt, [set(3, 2), set(6, 0)]).status).toBe(
      "invalid",
    );
  });
  it("rejects negative and fractional values", () => {
    expect(validateMatchScore(fmt, [set(-1, 6)]).status).toBe("invalid");
    expect(validateMatchScore(fmt, [set(6.5, 2)]).status).toBe("invalid");
  });
});

describe("match tiebreak decider", () => {
  const fmt = f.bestOf3MatchTiebreak!;
  it("accepts a 10-point decider", () => {
    const r = validateMatchScore(fmt, [set(6, 4), set(3, 6), mtb(10, 7)]);
    expect(r).toMatchObject({
      status: "complete",
      winner: "A",
      setsWon: [2, 1],
    });
  });
  it("requires a two-point margin", () => {
    expect(
      validateMatchScore(fmt, [set(6, 4), set(3, 6), mtb(10, 9)]).status,
    ).toBe("incomplete");
    expect(
      validateMatchScore(fmt, [set(6, 4), set(3, 6), mtb(11, 9)]).status,
    ).toBe("complete");
  });
  it("rejects an ordinary third set", () => {
    expect(
      validateMatchScore(fmt, [set(6, 4), set(3, 6), set(6, 2)]).status,
    ).toBe("invalid");
  });
  it("rejects a match tiebreak when sets are not level", () => {
    expect(validateMatchScore(fmt, [set(6, 4), mtb(10, 3)]).status).toBe(
      "invalid",
    );
  });
  it("supports a single match tiebreak format", () => {
    expect(validateMatchScore(f.tiebreakOnly!, [mtb(4, 10)])).toMatchObject({
      status: "complete",
      winner: "B",
    });
  });
});

describe("short and pro sets", () => {
  it.each([
    [4, 0],
    [4, 1],
    [4, 2],
    [5, 3],
  ])("accepts short set %i-%i", (a, b) => {
    expect(validateMatchScore(f.oneShortSet!, [set(a, b)]).status).toBe(
      "complete",
    );
  });
  it("needs a tiebreak at 5-4", () => {
    expect(validateMatchScore(f.oneShortSet!, [set(5, 4)]).status).toBe(
      "invalid",
    );
    expect(validateMatchScore(f.oneShortSet!, [set(5, 4, [7, 3])]).status).toBe(
      "complete",
    );
  });
  it("treats 4-3 as in progress", () => {
    expect(validateMatchScore(f.oneShortSet!, [set(4, 3)]).status).toBe(
      "incomplete",
    );
  });
  it("handles pro set 8", () => {
    expect(validateMatchScore(f.proSet8!, [set(8, 6)]).status).toBe("complete");
    expect(validateMatchScore(f.proSet8!, [set(9, 8, [7, 4])]).status).toBe(
      "complete",
    );
    expect(validateMatchScore(f.proSet8!, [set(8, 7)]).status).toBe(
      "incomplete",
    );
  });
});

describe("advantage sets", () => {
  const fmt = {
    ...f.oneSet!,
    set: { gamesToWin: 6, tiebreak: false, tiebreakTarget: 7 },
  };
  it("requires a two-game margin with no cap", () => {
    expect(validateMatchScore(fmt, [set(6, 5)]).status).toBe("incomplete");
    expect(validateMatchScore(fmt, [set(7, 5)]).status).toBe("complete");
    expect(validateMatchScore(fmt, [set(12, 10)]).status).toBe("complete");
    expect(validateMatchScore(fmt, [set(12, 9)]).status).toBe("invalid");
  });
});

describe("best of 5", () => {
  it("needs three sets", () => {
    const fmt = f.bestOf5!;
    expect(validateMatchScore(fmt, [set(6, 0), set(6, 0)]).status).toBe(
      "incomplete",
    );
    expect(
      validateMatchScore(fmt, [set(6, 0), set(6, 0), set(6, 0)]).winner,
    ).toBe("A");
  });
});
