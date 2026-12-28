import { redactMetadata } from "./redact";
import type { RequestContext } from "./request-context";

export const logLevels = ["debug", "info", "warn", "error"] as const;
export type LogLevel = (typeof logLevels)[number];

export type LogMetadata = Readonly<Record<string, unknown>>;

export type LogRecord = Readonly<{
  timestamp: string;
  level: LogLevel;
  service: "maria-tennis";
  message: string;
  correlationId?: string;
  organizationId?: string;
  actorId?: string;
  metadata?: unknown;
}>;

export type Logger = Readonly<{
  debug: (message: string, metadata?: LogMetadata) => void;
  info: (message: string, metadata?: LogMetadata) => void;
  warn: (message: string, metadata?: LogMetadata) => void;
  error: (message: string, metadata?: LogMetadata) => void;
}>;

type LoggerOptions = Readonly<{
  sink: (record: LogRecord) => void;
  now?: () => Date;
  context?: () => RequestContext | undefined;
  minimumLevel?: LogLevel;
}>;

const levelPriority: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

export function createLogger(options: LoggerOptions): Logger {
  const now = options.now ?? (() => new Date());
  const contextProvider = options.context ?? (() => undefined);
  const minimumPriority = levelPriority[options.minimumLevel ?? "info"];

  function write(
    level: LogLevel,
    message: string,
    metadata?: LogMetadata,
  ): void {
    if (levelPriority[level] < minimumPriority) {
      return;
    }

    const context = contextProvider();
    const safeMessage = redactMetadata(message);

    options.sink({
      timestamp: now().toISOString(),
      level,
      service: "maria-tennis",
      message:
        typeof safeMessage === "string"
          ? safeMessage
          : "Unserializable message",
      ...(context === undefined
        ? {}
        : {
            correlationId: context.correlationId,
            ...(context.organizationId === undefined
              ? {}
              : { organizationId: context.organizationId }),
            ...(context.actorId === undefined
              ? {}
              : { actorId: context.actorId }),
          }),
      ...(metadata === undefined ? {} : { metadata: redactMetadata(metadata) }),
    });
  }

  return Object.freeze({
    debug: (message, metadata) => write("debug", message, metadata),
    info: (message, metadata) => write("info", message, metadata),
    warn: (message, metadata) => write("warn", message, metadata),
    error: (message, metadata) => write("error", message, metadata),
  });
}

export function parseLogLevel(value: string | undefined): LogLevel {
  const normalized = value?.toLowerCase();
  return logLevels.find((level) => level === normalized) ?? "info";
}
