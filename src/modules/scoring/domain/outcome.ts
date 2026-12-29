import type { Side } from "./match-score";

export type MatchOutcomeKind =
  | "completed"
  | "walkover"
  | "retirement"
  | "default"
  | "disqualification"
  | "suspended"
  | "abandoned"
  | "postponed"
  | "cancelled";

export type ResultStatus =
  "draft" | "submitted" | "approved" | "rejected" | "corrected" | "voided";

export type OutcomeInput = Readonly<{
  kind: MatchOutcomeKind;
  /** Side that advances / is credited with the win, when the outcome has a winner. */
  winner?: Side | null;
  reason?: string;
}>;

const NEEDS_WINNER: ReadonlySet<MatchOutcomeKind> = new Set([
  "completed",
  "walkover",
  "retirement",
  "default",
  "disqualification",
]);
const NEEDS_REASON: ReadonlySet<MatchOutcomeKind> = new Set([
  "walkover",
  "retirement",
  "default",
  "disqualification",
  "abandoned",
  "cancelled",
]);
const NO_WINNER: ReadonlySet<MatchOutcomeKind> = new Set([
  "suspended",
  "abandoned",
  "postponed",
  "cancelled",
]);

export function validateOutcome(input: OutcomeInput): string[] {
  const errors: string[] = [];
  if (NEEDS_WINNER.has(input.kind) && !input.winner)
    errors.push(`${input.kind} requires a winner.`);
  if (NO_WINNER.has(input.kind) && input.winner)
    errors.push(`${input.kind} cannot have a winner.`);
  if (NEEDS_REASON.has(input.kind) && !(input.reason ?? "").trim()) {
    errors.push(`${input.kind} requires a reason.`);
  }
  return errors;
}

/** Outcomes that fix a winner and let a draw progress. */
export function decidesMatch(kind: MatchOutcomeKind): boolean {
  return NEEDS_WINNER.has(kind);
}

/** Outcomes that can later resume or be rescheduled. */
export function isResumable(kind: MatchOutcomeKind): boolean {
  return kind === "suspended" || kind === "postponed";
}

const TRANSITIONS: Readonly<Record<ResultStatus, readonly ResultStatus[]>> = {
  draft: ["submitted", "voided"],
  submitted: ["approved", "rejected", "voided"],
  rejected: ["submitted", "voided"],
  approved: ["corrected", "voided"],
  corrected: ["submitted", "voided"],
  voided: [],
};

export function canTransitionResult(
  from: ResultStatus,
  to: ResultStatus,
): boolean {
  return TRANSITIONS[from].includes(to);
}

/** Only approved results count toward standings and progression. */
export function countsForStandings(status: ResultStatus): boolean {
  return status === "approved";
}
