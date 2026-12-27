# Platform library

This directory contains the deliberately small shared foundation:

- `shared-kernel`: opaque identifiers, integer money, pagination, and typed results;
- `application`: framework-independent application error contracts;
- `observability`: correlation context, structured logging, and secret redaction.

Tennis rules belong to their owning module rather than this directory. Shared code must not become a miscellaneous utility collection.

`server-logger.ts` is a server-only entry point. Browser-facing code must use safe DTOs and must never import server logging, database, authorization, or environment-access modules.
