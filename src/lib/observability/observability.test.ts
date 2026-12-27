import { describe, expect, it } from "vitest";

import {
  correlationId,
  createLogger,
  getRequestContext,
  parseLogLevel,
  runWithRequestContext,
} from "./index";
import type { LogRecord } from "./logger-core";

describe("observability foundation", () => {
  it("accepts safe correlation identifiers and replaces untrusted values", () => {
    expect(correlationId(" request-123 ")).toBe("request-123");
    expect(correlationId("bad header with spaces")).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("preserves request context across asynchronous work", async () => {
    const id = correlationId("request-456");

    const stored = await runWithRequestContext(
      { correlationId: id, organizationId: "organization-1" },
      async () => {
        await Promise.resolve();
        return getRequestContext();
      },
    );

    expect(stored).toEqual({
      correlationId: "request-456",
      organizationId: "organization-1",
    });
    expect(getRequestContext()).toBeUndefined();
  });

  it("writes structured records with context and redacted secrets", () => {
    const records: LogRecord[] = [];
    const logger = createLogger({
      now: () => new Date("2026-12-27T12:00:00.000Z"),
      minimumLevel: "debug",
      context: () => ({
        correlationId: correlationId("request-789"),
        actorId: "actor-1",
      }),
      sink: (record) => records.push(record),
    });
    const circular: Record<string, unknown> = {};
    circular.self = circular;

    logger.error("Database postgresql://owner:unsafe@localhost failed", {
      password: "unsafe",
      authorization: "Bearer unsafe-token",
      nested: {
        sessionToken: "unsafe-session",
        query: "?token=unsafe-query",
      },
      circular,
      amount: 50_000n,
    });

    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      timestamp: "2026-12-27T12:00:00.000Z",
      level: "error",
      service: "maria-tennis",
      correlationId: "request-789",
      actorId: "actor-1",
    });

    const serialized = JSON.stringify(records[0]);
    expect(serialized).not.toContain("unsafe");
    expect(serialized).toContain("[REDACTED]");
    expect(serialized).toContain("[CIRCULAR]");
    expect(serialized).toContain("50000");
  });

  it("filters records below the configured level", () => {
    const records: LogRecord[] = [];
    const logger = createLogger({
      minimumLevel: "warn",
      sink: (record) => records.push(record),
    });

    logger.info("not written");
    logger.warn("written");

    expect(records.map((record) => record.message)).toEqual(["written"]);
    expect(parseLogLevel("ERROR")).toBe("error");
    expect(parseLogLevel("unexpected")).toBe("info");
  });
});
