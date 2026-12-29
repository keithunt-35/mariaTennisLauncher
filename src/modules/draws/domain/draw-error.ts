export type DrawErrorCode =
  | "TOO_FEW_ENTRIES"
  | "DUPLICATE_ENTRY"
  | "EMPTY_ENTRY_ID"
  | "INVALID_SEEDS"
  | "INVALID_GROUP_COUNT"
  | "INVALID_MANUAL_GROUPS"
  | "THIRD_PLACE_UNAVAILABLE";

export type DrawError = Readonly<{ code: DrawErrorCode; message: string }>;

export function drawError(code: DrawErrorCode, message: string): DrawError {
  return { code, message };
}

/** Returns an error when ids are blank or repeated. */
export function validateEntryIds(ids: readonly string[]): DrawError | null {
  const seen = new Set<string>();
  for (const id of ids) {
    if (id.trim().length === 0) {
      return drawError("EMPTY_ENTRY_ID", "Entry identifiers cannot be empty.");
    }
    if (seen.has(id)) {
      return drawError(
        "DUPLICATE_ENTRY",
        `Entry ${id} appears more than once.`,
      );
    }
    seen.add(id);
  }
  return null;
}
