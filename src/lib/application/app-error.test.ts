import { describe, expect, it } from "vitest";

import { AppError, asAppError } from "./app-error";

describe("AppError", () => {
  it("keeps internal diagnostics out of its public representation", () => {
    const error = new AppError({
      code: "PERMISSION_DENIED",
      message: "User 123 lacks payments.read for organization secret-org-id",
    });

    expect(error.message).toContain("secret-org-id");
    expect(error.toPublicError("correlation-123")).toEqual({
      code: "PERMISSION_DENIED",
      message: "You do not have permission to perform this action.",
      status: 403,
      correlationId: "correlation-123",
    });
    expect(JSON.stringify(error)).not.toContain("secret-org-id");
  });

  it("supports safe field errors for expected validation failures", () => {
    const error = new AppError({
      code: "VALIDATION_ERROR",
      message: "Registration input failed schema validation",
      fieldErrors: { email: ["Enter a valid email address."] },
    });

    expect(error.toPublicError()).toMatchObject({
      status: 400,
      fieldErrors: { email: ["Enter a valid email address."] },
    });
  });

  it("normalizes unknown exceptions without exposing their message", () => {
    const normalized = asAppError(new Error("database password leaked here"));

    expect(normalized.code).toBe("INTERNAL_ERROR");
    expect(normalized.toPublicError().message).toBe(
      "An unexpected error occurred.",
    );
    expect(normalized.message).toContain("database password");
  });
});
