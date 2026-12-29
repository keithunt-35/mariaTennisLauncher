import { describe, expect, it } from "vitest";

import {
  acceptsEntries,
  allowsDrawGeneration,
  tournamentStatuses,
  validateTransition,
} from "./tournament-lifecycle";

describe("tournament lifecycle", () => {
  it("allows the complete forward path in order", () => {
    const path = [
      "draft",
      "entries_open",
      "entries_closed",
      "draw_preparation",
      "ready_to_publish",
      "in_progress",
      "completed",
      "archived",
    ] as const;

    for (let index = 0; index < path.length - 1; index += 1) {
      const result = validateTransition({
        from: path[index]!,
        to: path[index + 1]!,
      });
      expect(result.ok).toBe(true);
    }
  });

  it("rejects skipped and backward transitions", () => {
    expect(
      validateTransition({ from: "draft", to: "in_progress" }),
    ).toMatchObject({
      ok: false,
      error: { code: "INVALID_TRANSITION" },
    });
    expect(
      validateTransition({ from: "entries_closed", to: "entries_open" }),
    ).toMatchObject({ ok: false, error: { code: "INVALID_TRANSITION" } });
  });

  it("treats cancelled and archived as terminal", () => {
    for (const from of ["cancelled", "archived"] as const) {
      for (const to of tournamentStatuses) {
        expect(validateTransition({ from, to })).toMatchObject({
          ok: false,
          error: { code: "TERMINAL_STATUS" },
        });
      }
    }
  });

  it("requires a reason to cancel and exceptional authority once play has started", () => {
    expect(
      validateTransition({ from: "draft", to: "cancelled" }),
    ).toMatchObject({
      ok: false,
      error: { code: "REASON_REQUIRED" },
    });
    expect(
      validateTransition({
        from: "draft",
        to: "cancelled",
        reason: "Venue unavailable",
      }).ok,
    ).toBe(true);
    expect(
      validateTransition({
        from: "in_progress",
        to: "cancelled",
        reason: "Flooding",
      }),
    ).toMatchObject({
      ok: false,
      error: { code: "EXCEPTIONAL_AUTHORITY_REQUIRED" },
    });
    expect(
      validateTransition({
        from: "in_progress",
        to: "cancelled",
        reason: "Flooding",
        hasExceptionalAuthority: true,
      }).ok,
    ).toBe(true);
  });

  it("does not allow completed tournaments to be cancelled", () => {
    expect(
      validateTransition({
        from: "completed",
        to: "cancelled",
        reason: "Mistake",
      }),
    ).toMatchObject({ ok: false, error: { code: "INVALID_TRANSITION" } });
  });

  it("limits entries and draw generation to the right stages", () => {
    expect(tournamentStatuses.filter(acceptsEntries)).toEqual(["entries_open"]);
    expect(tournamentStatuses.filter(allowsDrawGeneration)).toEqual([
      "entries_closed",
      "draw_preparation",
    ]);
  });
});
