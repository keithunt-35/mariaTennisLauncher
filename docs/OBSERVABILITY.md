# Errors and Observability

## Error policy

Expected business failures are return values, normally `Result<Value, AppError>`. Examples include validation errors, lifecycle conflicts, schedule conflicts, and permission denials. Unexpected failures may throw and are normalized to `INTERNAL_ERROR` at the application boundary.

`AppError.message` is diagnostic and must remain server-side. `AppError.toPublicError()` returns the stable code, safe message, HTTP-oriented status, optional safe field errors, and optional correlation ID. JSON serialization uses the public representation so internal messages are not exposed accidentally.

Never send stack traces, database errors, tenant identifiers, authorization reasons, or dependency error objects to a browser.

## Correlation context

`correlationId()` accepts a bounded identifier containing letters, numbers, periods, underscores, or hyphens. Missing or invalid input is replaced with a UUID. `runWithRequestContext()` stores correlation, organization, and actor identifiers through Node.js `AsyncLocalStorage` so nested server operations can log without passing context through every function.

Future Server Action and Route Handler adapters must create or validate a correlation ID at the trust boundary and execute their application use case inside this context.

## Structured logging

Server code imports the singleton from:

```ts
import { logger } from "@/lib/observability/server-logger";
```

The logger emits one JSON object per line with:

- UTC timestamp;
- level;
- service name;
- safe message;
- correlation ID when available;
- organization and actor identifiers when available;
- redacted structured metadata.

The minimum level comes from `LOG_LEVEL` and defaults to `info`. Supported values are `debug`, `info`, `warn`, and `error`.

Metadata keys containing password, passphrase, secret, token, authorization, cookie, session, emergency-contact, or payment-note terms are redacted. Bearer credentials, database URL passwords, and common secret query parameters in string values are also redacted. Redaction is defense in depth; callers must still avoid logging unnecessary personal or financial data.

## Next.js integration

`src/instrumentation.ts` uses the stable Next.js `onRequestError` convention. It logs server request errors only in the Node.js runtime, records route metadata rather than raw request URLs or headers, and accepts only the correlation header. The logger entry point is marked `server-only` to prevent client-bundle imports.

## Review checklist

- Model expected failures as values.
- Use stable error codes rather than parsing messages.
- Attach a correlation ID to user-visible unexpected failures.
- Log identifiers needed for investigation, not complete records.
- Never log secrets, session data, emergency contacts, private notes, or payment details.
- Keep public DTOs smaller than persistence records.
- Test each new sensitive field against logging and public serialization paths.
