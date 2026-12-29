import { describe, expect, it } from "vitest";

import {
  bracketSize,
  generateKnockoutDraw,
  resolveKnockout,
  standardSeedOrder,
  type KnockoutDraw,
  type KnockoutEntry,
} from "./knockout";

const entriesOf = (count: number, seeds = 0): KnockoutEntry[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `E${index + 1}`,
    ...(index < seeds ? { seed: index + 1 } : {}),
  }));

function draw(
  count: number,
  options: { seeds?: number; seed?: string; thirdPlace?: boolean } = {},
): KnockoutDraw {
  const result = generateKnockoutDraw({
    entries: entriesOf(count, options.seeds ?? 0),
    randomSeed: options.seed ?? "test-seed",
    ...(options.thirdPlace ? { thirdPlacePlayoff: true } : {}),
  });
  if (!result.ok) throw new Error(result.error.message);
  return result.value;
}

const positionOf = (value: KnockoutDraw, id: string) => value.slots.indexOf(id);

describe("bracket sizing", () => {
  it.each([
    [2, 2],
    [3, 4],
    [4, 4],
    [5, 8],
    [8, 8],
    [13, 16],
    [16, 16],
    [17, 32],
    [32, 32],
    [64, 64],
  ])("%i entries use a %i-slot bracket", (entries, size) => {
    expect(bracketSize(entries)).toBe(size);
  });

  it("builds the standard seed order", () => {
    expect(standardSeedOrder(4)).toEqual([1, 4, 3, 2]);
    expect(standardSeedOrder(8)).toEqual([1, 8, 5, 4, 3, 6, 7, 2]);
  });
});

describe("knockout generation", () => {
  it.each([2, 3, 4, 5, 8, 13, 16, 17, 32, 33, 64])(
    "%i entries: every entry placed once and n-1 matches decide a champion",
    (count) => {
      const result = draw(count);
      const placed = result.slots.filter((slot) => slot !== null);

      expect(result.size).toBe(bracketSize(count));
      expect(result.byes).toBe(result.size - count);
      expect(placed).toHaveLength(count);
      expect(new Set(placed).size).toBe(count);

      const played = result.rounds.reduce(
        (total, round) => total + round.matches.length,
        0,
      );
      expect(played).toBe(count - 1);
    },
  );

  it("handles 13 entries with 3 byes and 12 played matches", () => {
    const result = draw(13);
    expect(result.size).toBe(16);
    expect(result.byes).toBe(3);
    expect(result.rounds[0]?.matches).toHaveLength(5);
    expect(result.rounds.flatMap((round) => round.matches)).toHaveLength(12);
  });

  it("never creates a match for a bye or pairs two byes", () => {
    for (let count = 2; count <= 64; count += 1) {
      const result = draw(count, { seed: `bye-${count}` });
      for (let position = 0; position < result.size; position += 2) {
        const pair = [result.slots[position], result.slots[position + 1]];
        expect(pair.filter((slot) => slot === null).length).toBeLessThanOrEqual(
          1,
        );
      }
      for (const match of result.rounds.flatMap((round) => round.matches)) {
        expect(JSON.stringify(match)).not.toContain("BYE");
      }
    }
  });

  it("marks entries that advance on a bye without a match", () => {
    const result = draw(5);
    const advanced = result.rounds[1]?.matches
      .flatMap((match) => [match.a, match.b])
      .filter(
        (participant) =>
          participant.kind === "entry" && participant.advancedByBye === true,
      );
    expect(advanced).toHaveLength(3);
  });

  it("is reproducible for the same random seed and varies with another", () => {
    expect(draw(13, { seed: "same" })).toEqual(draw(13, { seed: "same" }));
    const slots = new Set(
      ["a", "b", "c", "d", "e"].map((seed) =>
        draw(13, { seed }).slots.join(","),
      ),
    );
    expect(slots.size).toBeGreaterThan(1);
  });

  it("rejects too few, duplicate and blank entries", () => {
    const base = { randomSeed: "x" };
    expect(
      generateKnockoutDraw({ ...base, entries: entriesOf(1) }),
    ).toMatchObject({
      ok: false,
      error: { code: "TOO_FEW_ENTRIES" },
    });
    expect(
      generateKnockoutDraw({ ...base, entries: [{ id: "A" }, { id: "A" }] }),
    ).toMatchObject({ ok: false, error: { code: "DUPLICATE_ENTRY" } });
    expect(
      generateKnockoutDraw({ ...base, entries: [{ id: "A" }, { id: " " }] }),
    ).toMatchObject({ ok: false, error: { code: "EMPTY_ENTRY_ID" } });
  });
});

describe("seeding", () => {
  it("puts seed 1 first and seed 2 last for every size", () => {
    for (const count of [4, 5, 8, 13, 16, 32]) {
      const result = draw(count, { seeds: 2 });
      expect(positionOf(result, "E1")).toBe(0);
      expect(positionOf(result, "E2")).toBe(result.size - 1);
    }
  });

  it("keeps seeds 1-4 in separate quarters across many random seeds", () => {
    for (let run = 0; run < 40; run += 1) {
      const result = draw(32, { seeds: 4, seed: `quarters-${run}` });
      const quarter = result.size / 4;
      const quarters = ["E1", "E2", "E3", "E4"].map((id) =>
        Math.floor(positionOf(result, id) / quarter),
      );
      expect(new Set(quarters).size).toBe(4);
    }
  });

  it("keeps seeds 1-8 in separate eighths across many random seeds", () => {
    for (let run = 0; run < 40; run += 1) {
      const result = draw(32, { seeds: 8, seed: `eighths-${run}` });
      const eighth = result.size / 8;
      const eighths = Array.from({ length: 8 }, (_, index) =>
        Math.floor(positionOf(result, `E${index + 1}`) / eighth),
      );
      expect(new Set(eighths).size).toBe(8);
    }
  });

  it("randomises seeds 3 and 4 between their two positions", () => {
    const sides = new Set<number>();
    for (let run = 0; run < 40; run += 1) {
      sides.add(positionOf(draw(16, { seeds: 4, seed: `r${run}` }), "E3"));
    }
    expect(sides.size).toBe(2);
  });

  it("gives byes to the highest seeds first", () => {
    for (let run = 0; run < 20; run += 1) {
      const result = draw(13, { seeds: 3, seed: `byes-${run}` });
      for (const id of ["E1", "E2", "E3"]) {
        const position = positionOf(result, id);
        const partner =
          result.slots[position % 2 === 0 ? position + 1 : position - 1];
        expect(partner).toBeNull();
      }
    }
  });

  it("rejects seeds with gaps or duplicates", () => {
    const gap = generateKnockoutDraw({
      entries: [
        { id: "A", seed: 1 },
        { id: "B", seed: 3 },
        { id: "C" },
        { id: "D" },
      ],
      randomSeed: "x",
    });
    const duplicate = generateKnockoutDraw({
      entries: [
        { id: "A", seed: 1 },
        { id: "B", seed: 1 },
        { id: "C" },
        { id: "D" },
      ],
      randomSeed: "x",
    });
    expect(gap).toMatchObject({ ok: false, error: { code: "INVALID_SEEDS" } });
    expect(duplicate).toMatchObject({
      ok: false,
      error: { code: "INVALID_SEEDS" },
    });
  });
});

describe("third-place playoff", () => {
  it("adds a playoff between the semifinal losers", () => {
    const result = draw(8, { thirdPlace: true });
    const semifinals = result.rounds[1]?.matches ?? [];
    expect(result.thirdPlace?.a).toEqual({
      kind: "loser",
      matchId: semifinals[0]?.id,
    });
    expect(result.thirdPlace?.b).toEqual({
      kind: "loser",
      matchId: semifinals[1]?.id,
    });
  });

  it("is unavailable when a semifinal is a bye", () => {
    expect(
      generateKnockoutDraw({
        entries: entriesOf(3),
        randomSeed: "x",
        thirdPlacePlayoff: true,
      }),
    ).toMatchObject({ ok: false, error: { code: "THIRD_PLACE_UNAVAILABLE" } });
  });
});

describe("winner progression", () => {
  it("advances winners round by round to a champion", () => {
    const result = draw(8, { seeds: 4, thirdPlace: true });
    const winners: Record<string, string> = {};

    // The lowest entry number wins every match.
    const lowest = (a?: string, b?: string) =>
      Number((a ?? "E99").slice(1)) < Number((b ?? "E99").slice(1)) ? a : b;

    const all = [
      ...result.rounds.flatMap((round) => round.matches),
      ...(result.thirdPlace ? [result.thirdPlace] : []),
    ];
    for (const match of all) {
      const resolved = resolveKnockout(result, winners).matches[match.id];
      const winner = lowest(resolved?.a, resolved?.b);
      expect(winner).toBeDefined();
      winners[match.id] = winner as string;
    }

    const final = resolveKnockout(result, winners);
    expect(final.invalid).toEqual([]);
    expect(final.champion).toBe("E1");
    expect(final.runnerUp).toBe("E2");
    expect(final.thirdPlace).toBe("E3");
  });

  it("leaves downstream matches unresolved until results exist", () => {
    const result = draw(4);
    const partial = resolveKnockout(result, {});
    const final = result.rounds[1]?.matches[0];
    expect(partial.matches[final?.id ?? ""]).toEqual({});
    expect(partial.champion).toBeUndefined();
  });

  it("rejects a winner who is not in the match", () => {
    const result = draw(4);
    const first = result.rounds[0]?.matches[0];
    const outcome = resolveKnockout(result, {
      [first?.id ?? ""]: "NOT-AN-ENTRY",
    });
    expect(outcome.invalid).toEqual([first?.id]);
  });
});
