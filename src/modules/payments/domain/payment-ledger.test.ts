import { describe, expect, it } from "vitest";

import { money } from "@/lib/shared-kernel";

import {
  summarizeLedger,
  validateLedgerEntry,
  type LedgerEntry,
} from "./payment-ledger";

const expected = money(50_000n, "UGX");
const at = "2027-12-01T09:00:00.000Z";

const payment = (amount: bigint, currency = "UGX"): LedgerEntry => ({
  kind: "payment",
  amount: money(amount, currency),
  method: "cash",
  recordedAt: at,
});

describe("payment ledger", () => {
  it("starts unpaid with the full fee outstanding", () => {
    const summary = summarizeLedger(expected, []);
    expect(summary.status).toBe("unpaid");
    expect(summary.outstanding.amountMinor).toBe(50_000n);
  });

  it("supports two UGX 25,000 installments", () => {
    const first = summarizeLedger(expected, [payment(25_000n)]);
    expect(first.status).toBe("partially_paid");
    expect(first.outstanding.amountMinor).toBe(25_000n);

    const second = summarizeLedger(expected, [
      payment(25_000n),
      payment(25_000n),
    ]);
    expect(second.status).toBe("paid");
    expect(second.outstanding.amountMinor).toBe(0n);
  });

  it("rejects overpayment, zero amounts and a different currency", () => {
    const ledger = [payment(40_000n)];

    expect(
      validateLedgerEntry(expected, ledger, payment(10_001n)),
    ).toMatchObject({ ok: false, error: { code: "EXCEEDS_OUTSTANDING" } });
    expect(validateLedgerEntry(expected, ledger, payment(0n))).toMatchObject({
      ok: false,
      error: { code: "NON_POSITIVE_AMOUNT" },
    });
    expect(
      validateLedgerEntry(expected, ledger, payment(1_000n, "USD")),
    ).toMatchObject({ ok: false, error: { code: "CURRENCY_MISMATCH" } });
    expect(validateLedgerEntry(expected, ledger, payment(10_000n)).ok).toBe(
      true,
    );
  });

  it("marks a fully refunded payment as refunded and limits refunds", () => {
    const paid = [payment(50_000n)];
    const refund: LedgerEntry = {
      kind: "refund",
      amount: money(50_000n, "UGX"),
      recordedAt: at,
    };

    expect(summarizeLedger(expected, [...paid, refund]).status).toBe(
      "refunded",
    );
    expect(
      validateLedgerEntry(expected, paid, {
        ...refund,
        amount: money(50_001n, "UGX"),
      }),
    ).toMatchObject({ ok: false, error: { code: "EXCEEDS_REFUNDABLE" } });
  });

  it("treats a full waiver as waived and requires a reason", () => {
    const waiver: LedgerEntry = {
      kind: "waiver",
      amount: expected,
      reason: "Junior development scholarship",
      recordedAt: at,
    };

    const summary = summarizeLedger(expected, [waiver]);
    expect(summary.status).toBe("waived");
    expect(summary.outstanding.amountMinor).toBe(0n);
    expect(
      validateLedgerEntry(expected, [], { ...waiver, reason: "  " }),
    ).toMatchObject({ ok: false, error: { code: "REASON_REQUIRED" } });
  });

  it("reduces the amount due for a partial waiver", () => {
    const summary = summarizeLedger(expected, [
      {
        kind: "waiver",
        amount: money(20_000n, "UGX"),
        reason: "Member discount",
        recordedAt: at,
      },
      payment(30_000n),
    ]);

    expect(summary.status).toBe("paid");
    expect(summary.outstanding.amountMinor).toBe(0n);
  });
});
