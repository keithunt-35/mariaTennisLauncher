import { err, ok, type Result } from "@/lib/shared-kernel";

export const tournamentStatuses = [
  "draft",
  "entries_open",
  "entries_closed",
  "draw_preparation",
  "ready_to_publish",
  "in_progress",
  "completed",
  "cancelled",
  "archived",
] as const;
export type TournamentStatus = (typeof tournamentStatuses)[number];

/** Forward path from DESIGN.md section 9. */
const forward: Readonly<Record<TournamentStatus, readonly TournamentStatus[]>> =
  {
    draft: ["entries_open"],
    entries_open: ["entries_closed"],
    entries_closed: ["draw_preparation"],
    draw_preparation: ["ready_to_publish"],
    ready_to_publish: ["in_progress"],
    in_progress: ["completed"],
    completed: ["archived"],
    cancelled: [],
    archived: [],
  };

/** Statuses from which a tournament may be cancelled. */
const cancellable: ReadonlySet<TournamentStatus> = new Set([
  "draft",
  "entries_open",
  "entries_closed",
  "draw_preparation",
  "ready_to_publish",
  "in_progress",
]);

export type TransitionError = Readonly<{
  code:
    | "INVALID_TRANSITION"
    | "REASON_REQUIRED"
    | "TERMINAL_STATUS"
    | "EXCEPTIONAL_AUTHORITY_REQUIRED";
  message: string;
}>;

export type TransitionRequest = Readonly<{
  from: TournamentStatus;
  to: TournamentStatus;
  reason?: string;
  /** Cancelling an in-progress tournament needs explicit exceptional authority. */
  hasExceptionalAuthority?: boolean;
}>;

export function validateTransition(
  request: TransitionRequest,
): Result<TournamentStatus, TransitionError> {
  const { from, to } = request;

  if (from === "cancelled" || from === "archived") {
    return err({
      code: "TERMINAL_STATUS",
      message: `A ${from} tournament cannot change status.`,
    });
  }

  if (to === "cancelled") {
    if (!cancellable.has(from)) {
      return err({
        code: "INVALID_TRANSITION",
        message: `A ${from} tournament cannot be cancelled.`,
      });
    }
    if (!request.reason || request.reason.trim().length === 0) {
      return err({
        code: "REASON_REQUIRED",
        message: "Cancelling a tournament requires a recorded reason.",
      });
    }
    if (from === "in_progress" && request.hasExceptionalAuthority !== true) {
      return err({
        code: "EXCEPTIONAL_AUTHORITY_REQUIRED",
        message:
          "Cancelling a tournament in progress needs exceptional authority.",
      });
    }
    return ok(to);
  }

  if (!forward[from].includes(to)) {
    return err({
      code: "INVALID_TRANSITION",
      message: `A tournament cannot move from ${from} to ${to}.`,
    });
  }
  return ok(to);
}

/** Registration is only available while entries are open. */
export function acceptsEntries(status: TournamentStatus): boolean {
  return status === "entries_open";
}

/** Draws may only be generated once entries are closed and before play starts. */
export function allowsDrawGeneration(status: TournamentStatus): boolean {
  return status === "entries_closed" || status === "draw_preparation";
}
