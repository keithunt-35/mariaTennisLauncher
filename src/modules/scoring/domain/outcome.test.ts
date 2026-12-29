import { describe, expect, it } from "vitest";
import {
  canTransitionResult,
  countsForStandings,
  decidesMatch,
  isResumable,
  validateOutcome,
} from "./outcome";

describe("match outcomes", () => {
  it("requires winner and reason for a walkover", () => {
    expect(validateOutcome({ kind: "walkover" })).toHaveLength(2);
    expect(
      validateOutcome({ kind: "walkover", winner: "A", reason: "No show" }),
    ).toEqual([]);
  });
  it("completed needs a winner but no reason", () => {
    expect(validateOutcome({ kind: "completed", winner: "B" })).toEqual([]);
  });
  it("suspended and postponed cannot have a winner", () => {
    expect(validateOutcome({ kind: "suspended", winner: "A" })).toHaveLength(1);
    expect(validateOutcome({ kind: "postponed" })).toEqual([]);
  });
  it("abandoned needs a reason", () => {
    expect(validateOutcome({ kind: "abandoned" })).toHaveLength(1);
  });
  it("classifies outcomes", () => {
    expect(decidesMatch("retirement")).toBe(true);
    expect(decidesMatch("abandoned")).toBe(false);
    expect(isResumable("suspended")).toBe(true);
    expect(isResumable("walkover")).toBe(false);
  });
});

describe("result lifecycle", () => {
  it("allows the approval path", () => {
    expect(canTransitionResult("draft", "submitted")).toBe(true);
    expect(canTransitionResult("submitted", "approved")).toBe(true);
    expect(canTransitionResult("approved", "corrected")).toBe(true);
  });
  it("blocks skipping approval and leaving voided", () => {
    expect(canTransitionResult("draft", "approved")).toBe(false);
    expect(canTransitionResult("voided", "submitted")).toBe(false);
  });
  it("only approved results count", () => {
    expect(countsForStandings("approved")).toBe(true);
    expect(countsForStandings("submitted")).toBe(false);
  });
});
