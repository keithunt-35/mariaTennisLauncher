import { describe, expect, it } from "vitest";
import { awardPoint, displayGame, newGame } from "./game-point";

const play = (seq: ("A" | "B")[], noAd = false) =>
  seq.reduce((s, p) => awardPoint(s, p), newGame(noAd));

describe("game points", () => {
  it("counts love to 40", () => {
    expect(displayGame(play(["A", "A", "B"]))).toBe("30-15");
    expect(displayGame(play(["A", "A", "A"]))).toBe("40-0");
  });
  it("wins on the fourth point from 40-0", () => {
    expect(play(["A", "A", "A", "A"]).winner).toBe("A");
  });
  it("handles deuce and advantage", () => {
    const deuce = play(["A", "A", "A", "B", "B", "B"]);
    expect(displayGame(deuce)).toBe("Deuce");
    expect(displayGame(awardPoint(deuce, "B"))).toBe("Ad B");
    expect(displayGame(awardPoint(awardPoint(deuce, "B"), "A"))).toBe("Deuce");
    expect(awardPoint(awardPoint(deuce, "B"), "B").winner).toBe("B");
  });
  it("plays a deciding point in no-ad", () => {
    const s = play(["A", "A", "A", "B", "B", "B"], true);
    expect(displayGame(s)).toBe("Deciding point");
    expect(awardPoint(s, "A").winner).toBe("A");
  });
  it("refuses points after the game ends", () => {
    expect(() => awardPoint(play(["B", "B", "B", "B"]), "A")).toThrow();
  });
});
