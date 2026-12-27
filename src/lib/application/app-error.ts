export const appErrorCodes = [
  "VALIDATION_ERROR",
  "AUTHENTICATION_REQUIRED",
  "PERMISSION_DENIED",
  "TENANT_MISMATCH",
  "STATE_CONFLICT",
  "CONCURRENCY_CONFLICT",
  "SCHEDULE_CONFLICT",
  "INVALID_SCORE",
  "DOWNSTREAM_IMPACT",
  "NOT_FOUND",
  "SERVICE_UNAVAILABLE",
  "INTERNAL_ERROR",
] as const;

export type AppErrorCode = (typeof appErrorCodes)[number];

export type FieldErrors = Readonly<Record<string, readonly string[]>>;

export type PublicError = Readonly<{
  code: AppErrorCode;
  message: string;
  status: number;
  correlationId?: string;
  fieldErrors?: FieldErrors;
}>;

type AppErrorOptions = Readonly<{
  code: AppErrorCode;
  message: string;
  publicMessage?: string;
  status?: number;
  fieldErrors?: FieldErrors;
  cause?: unknown;
}>;

const defaultStatuses: Record<AppErrorCode, number> = {
  VALIDATION_ERROR: 400,
  AUTHENTICATION_REQUIRED: 401,
  PERMISSION_DENIED: 403,
  TENANT_MISMATCH: 403,
  STATE_CONFLICT: 409,
  CONCURRENCY_CONFLICT: 409,
  SCHEDULE_CONFLICT: 409,
  INVALID_SCORE: 422,
  DOWNSTREAM_IMPACT: 409,
  NOT_FOUND: 404,
  SERVICE_UNAVAILABLE: 503,
  INTERNAL_ERROR: 500,
};

const defaultPublicMessages: Record<AppErrorCode, string> = {
  VALIDATION_ERROR: "Some submitted information is invalid.",
  AUTHENTICATION_REQUIRED: "Sign in is required to continue.",
  PERMISSION_DENIED: "You do not have permission to perform this action.",
  TENANT_MISMATCH: "The requested resource is not available.",
  STATE_CONFLICT: "The record changed or is not in the required state.",
  CONCURRENCY_CONFLICT: "The record was updated by another request.",
  SCHEDULE_CONFLICT: "The requested schedule contains a conflict.",
  INVALID_SCORE: "The submitted score is not valid for this match format.",
  DOWNSTREAM_IMPACT: "Dependent tournament records require review first.",
  NOT_FOUND: "The requested resource was not found.",
  SERVICE_UNAVAILABLE: "The service is temporarily unavailable.",
  INTERNAL_ERROR: "An unexpected error occurred.",
};

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly status: number;
  readonly publicMessage: string;
  readonly fieldErrors: FieldErrors | undefined;

  constructor(options: AppErrorOptions) {
    super(options.message, { cause: options.cause });
    this.name = "AppError";
    this.code = options.code;
    this.status = options.status ?? defaultStatuses[options.code];
    this.publicMessage =
      options.publicMessage ?? defaultPublicMessages[options.code];
    this.fieldErrors = options.fieldErrors;
  }

  toPublicError(correlationId?: string): PublicError {
    return {
      code: this.code,
      message: this.publicMessage,
      status: this.status,
      ...(correlationId === undefined ? {} : { correlationId }),
      ...(this.fieldErrors === undefined
        ? {}
        : { fieldErrors: this.fieldErrors }),
    };
  }

  toJSON(): PublicError {
    return this.toPublicError();
  }
}

export function asAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  return new AppError({
    code: "INTERNAL_ERROR",
    message: error instanceof Error ? error.message : "Unknown thrown value",
    cause: error,
  });
}
