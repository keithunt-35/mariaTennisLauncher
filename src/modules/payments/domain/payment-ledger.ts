import { err, money, ok, type Money, type Result } from "@/lib/shared-kernel";

export const paymentMethods = [
  "cash",
  "bank_transfer",
  "mobile_money",
  "other",
] as const;
export type PaymentMethod = (typeof paymentMethods)[number];

export type LedgerEntry = Readonly<
  | {
      kind: "payment";
      amount: Money;
      method: PaymentMethod;
      reference?: string;
      recordedAt: string;
    }
  | { kind: "refund"; amount: Money; reference?: string; recordedAt: string }
  | { kind: "waiver"; amount: Money; reason: string; recordedAt: string }
>;

export type PaymentStatus =
  "unpaid" | "partially_paid" | "paid" | "waived" | "refunded";

export type PaymentSummary = Readonly<{
  expected: Money;
  paid: Money;
  refunded: Money;
  waived: Money;
  netPaid: Money;
  outstanding: Money;
  status: PaymentStatus;
}>;

export type LedgerError = Readonly<{
  code:
    | "NON_POSITIVE_AMOUNT"
    | "CURRENCY_MISMATCH"
    | "EXCEEDS_OUTSTANDING"
    | "EXCEEDS_REFUNDABLE"
    | "REASON_REQUIRED";
  message: string;
}>;

/**
 * Derives balances and status from the immutable ledger. Nothing is stored
 * as a mutable balance, so corrections are always new entries.
 */
export function summarizeLedger(
  expected: Money,
  entries: readonly LedgerEntry[],
): PaymentSummary {
  const currency = expected.currency;
  const total = (kind: LedgerEntry["kind"]): bigint =>
    entries
      .filter((entry) => entry.kind === kind)
      .reduce((sum, entry) => sum + entry.amount.amountMinor, 0n);

  const paid = total("payment");
  const refunded = total("refund");
  const waived = total("waiver");
  const netPaid = paid - refunded;
  const due = expected.amountMinor - waived;
  const outstanding = due > netPaid ? due - netPaid : 0n;

  let status: PaymentStatus;
  if (due <= 0n && waived > 0n) status = "waived";
  else if (paid > 0n && refunded > 0n && netPaid === 0n) status = "refunded";
  else if (netPaid <= 0n) status = "unpaid";
  else if (netPaid < due) status = "partially_paid";
  else status = "paid";

  return {
    expected,
    paid: money(paid, currency),
    refunded: money(refunded, currency),
    waived: money(waived, currency),
    netPaid: money(netPaid, currency),
    outstanding: money(outstanding, currency),
    status,
  };
}

/** Validates a proposed entry against the current ledger before it is saved. */
export function validateLedgerEntry(
  expected: Money,
  entries: readonly LedgerEntry[],
  candidate: LedgerEntry,
): Result<LedgerEntry, LedgerError> {
  if (candidate.amount.amountMinor <= 0n) {
    return err({
      code: "NON_POSITIVE_AMOUNT",
      message: "Amounts must be greater than zero.",
    });
  }
  if (candidate.amount.currency !== expected.currency) {
    return err({
      code: "CURRENCY_MISMATCH",
      message: `Entry currency ${candidate.amount.currency} does not match ${expected.currency}.`,
    });
  }

  const summary = summarizeLedger(expected, entries);

  if (candidate.kind === "payment" || candidate.kind === "waiver") {
    if (candidate.amount.amountMinor > summary.outstanding.amountMinor) {
      return err({
        code: "EXCEEDS_OUTSTANDING",
        message: "The amount is greater than the outstanding balance.",
      });
    }
  }
  if (candidate.kind === "waiver" && candidate.reason.trim().length === 0) {
    return err({
      code: "REASON_REQUIRED",
      message: "A waiver requires a recorded reason.",
    });
  }
  if (
    candidate.kind === "refund" &&
    candidate.amount.amountMinor > summary.netPaid.amountMinor
  ) {
    return err({
      code: "EXCEEDS_REFUNDABLE",
      message: "The refund is greater than the amount paid and not refunded.",
    });
  }

  return ok(candidate);
}
