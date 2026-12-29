import { describe, expect, it } from "vitest";

import {
  allocateGroups,
  generateRoundRobin,
  validateManualGroups,
} from "./round-robin";

const ids = (count: number) =>
  Array.from({ length: count }, (_, index) => `E${index + 1}`);

function schedule(count: number) {
  const result = generateRoundRobin(ids(count));
  if (!result.ok) throw new Error(result.error.message);
  return result.value;
}

const pairKey = (a: string, b: string) => [a, b].sort().join("|");

describe("round robin", () => {
  it.each([
    [4, 6, 3],
    [5, 10, 5],
    [6, 15, 5],
    [8, 28, 7],
  ])(
    "%i entries give %i fixtures over %i rounds",
    (entries, fixtures, rounds) => {
      const result = schedule(entries);
      expect(result.totalFixtures).toBe(fixtures);
      expect(result.roundCount).toBe(rounds);
      expect(result.totalFixtures).toBe((entries * (entries - 1)) / 2);
    },
  );

  it.each([2, 3, 4, 5, 6, 7, 8, 9, 12])(
    "plays every pair exactly once for %i entries with no self-matches",
    (count) => {
      const result = schedule(count);
      const seen = new Set<string>();

      for (const round of result.rounds) {
        const playing = new Set<string>();
        for (const fixture of round.fixtures) {
          expect(fixture.entryA).not.toBe(fixture.entryB);
          const key = pairKey(fixture.entryA, fixture.entryB);
          expect(seen.has(key)).toBe(false);
          seen.add(key);
          // No entry plays twice in one round.
          expect(playing.has(fixture.entryA)).toBe(false);
          expect(playing.has(fixture.entryB)).toBe(false);
          playing.add(fixture.entryA);
          playing.add(fixture.entryB);
        }
      }
      expect(seen.size).toBe((count * (count - 1)) / 2);
    },
  );

  it("rests exactly one entry per round for odd groups and each entry once", () => {
    const result = schedule(5);
    const resting = result.rounds.map((round) => round.resting);
    expect(resting.every((entry) => entry !== undefined)).toBe(true);
    expect(new Set(resting).size).toBe(5);
  });

  it("has no resting entry for even groups", () => {
    expect(
      schedule(6).rounds.every((round) => round.resting === undefined),
    ).toBe(true);
  });

  it("numbers fixtures sequentially", () => {
    const numbers = schedule(6).rounds.flatMap((round) =>
      round.fixtures.map((fixture) => fixture.number),
    );
    expect(numbers).toEqual(
      Array.from({ length: 15 }, (_, index) => index + 1),
    );
  });

  it("rejects too few, duplicate and blank entries", () => {
    expect(generateRoundRobin(["A"])).toMatchObject({
      ok: false,
      error: { code: "TOO_FEW_ENTRIES" },
    });
    expect(generateRoundRobin(["A", "A"])).toMatchObject({
      ok: false,
      error: { code: "DUPLICATE_ENTRY" },
    });
    expect(generateRoundRobin(["A", " "])).toMatchObject({
      ok: false,
      error: { code: "EMPTY_ENTRY_ID" },
    });
  });
});

describe("group allocation", () => {
  const entries = ids(8).map((id, index) => ({ id, seed: index + 1 }));

  it("snakes seeds so the top seeds are in different groups", () => {
    const result = allocateGroups({
      entries,
      groupCount: 2,
      method: "seeded",
      randomSeed: "x",
    });
    expect(result).toEqual({
      ok: true,
      value: [
        ["E1", "E4", "E5", "E8"],
        ["E2", "E3", "E6", "E7"],
      ],
    });
  });

  it("is reproducible for the same random seed and balanced in size", () => {
    const request = {
      entries: ids(9).map((id) => ({ id })),
      groupCount: 2,
      method: "random" as const,
      randomSeed: "december-2027",
    };
    const first = allocateGroups(request);
    const second = allocateGroups(request);

    expect(first).toEqual(second);
    if (!first.ok) throw new Error("expected success");
    expect(first.value.map((group) => group.length).sort()).toEqual([4, 5]);
    expect(first.value.flat().sort()).toEqual(ids(9).sort());
  });

  it("changes allocation when the random seed changes", () => {
    const base = {
      entries: ids(12).map((id) => ({ id })),
      groupCount: 3,
      method: "random" as const,
    };
    const first = allocateGroups({ ...base, randomSeed: "a" });
    const second = allocateGroups({ ...base, randomSeed: "b" });
    expect(first).not.toEqual(second);
  });

  it("rejects groups that would hold fewer than two entries", () => {
    expect(
      allocateGroups({
        entries: ids(3).map((id) => ({ id })),
        groupCount: 2,
        method: "random",
        randomSeed: "x",
      }),
    ).toMatchObject({ ok: false, error: { code: "INVALID_GROUP_COUNT" } });
  });

  it("validates manual groups for coverage and duplicates", () => {
    const all = ids(4);
    expect(
      validateManualGroups(all, [
        ["E1", "E2"],
        ["E3", "E4"],
      ]).ok,
    ).toBe(true);
    expect(validateManualGroups(all, [["E1", "E2"], ["E3"]])).toMatchObject({
      ok: false,
      error: { code: "INVALID_MANUAL_GROUPS" },
    });
    expect(
      validateManualGroups(all, [
        ["E1", "E2"],
        ["E2", "E3"],
      ]),
    ).toMatchObject({
      ok: false,
      error: { code: "DUPLICATE_ENTRY" },
    });
  });
});
