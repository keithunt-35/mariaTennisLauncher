import type { Brand } from "@/lib/shared-kernel";

export type CorrelationId = Brand<string, "CorrelationId">;

const correlationIdPattern = /^[A-Za-z0-9._-]{8,128}$/;

export function correlationId(value?: string | null): CorrelationId {
  const normalized = value?.trim();

  if (normalized !== undefined && correlationIdPattern.test(normalized)) {
    return normalized as CorrelationId;
  }

  return crypto.randomUUID() as CorrelationId;
}
