import { describe, expect, it } from "vitest";

import {
  addMoney,
  currencyCode,
  entityId,
  err,
  mapResult,
  money,
  ok,
  pageRequest,
  subtractMoney,
} from "./index";

describe("shared kernel", () => {
  it("normalizes and validates opaque identifiers", () => {
    expect(entityId<"Tournament">("  tournament-1 ")).toBe("tournament-1");
    expect(() => entityId<"Tournament">("   ")).toThrow(TypeError);
  });

  it("uses bigint minor units and prevents cross-currency arithmetic", () => {
    const expected = money(50_000n, "ugx");
    const paid = money(25_000n, "UGX");

    expect(currencyCode(" ugx ")).toBe("UGX");
    expect(subtractMoney(expected, paid)).toEqual(money(25_000n, "UGX"));
    expect(addMoney(paid, paid)).toEqual(expected);
    expect(() => addMoney(expected, money(1n, "USD"))).toThrow(RangeError);
  });

  it("models expected outcomes as discriminated results", () => {
    expect(mapResult(ok(2), (value) => value * 3)).toEqual(ok(6));
    expect(mapResult(err("invalid"), (value: number) => value * 3)).toEqual(
      err("invalid"),
    );
  });

  it("bounds pagination input", () => {
    expect(pageRequest()).toEqual({ page: 1, pageSize: 25 });
    expect(pageRequest(2, 100)).toEqual({ page: 2, pageSize: 100 });
    expect(() => pageRequest(0, 25)).toThrow(RangeError);
    expect(() => pageRequest(1, 101)).toThrow(RangeError);
  });
});
