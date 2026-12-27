import type { Brand, EntityId } from "./brand";

export type { Brand, EntityId } from "./brand";
export { entityId } from "./brand";
export type { CurrencyCode, Money } from "./money";
export { addMoney, currencyCode, money, subtractMoney } from "./money";
export type { Page, PageRequest } from "./pagination";
export { pageRequest } from "./pagination";
export type { Result } from "./result";
export { err, mapResult, ok } from "./result";

export type UtcInstant = Brand<string, "UtcInstant">;

export type DateRange = Readonly<{
  startsAt: UtcInstant;
  endsBefore: UtcInstant;
}>;

export type DomainEventMetadata = Readonly<{
  eventId: EntityId<"DomainEvent">;
  eventType: string;
  aggregateType: string;
  aggregateId: string;
  aggregateVersion: number;
  occurredAt: UtcInstant;
  organizationId?: string;
  actorId?: string;
  correlationId?: string;
}>;

export function utcInstant(value: Date | string): UtcInstant {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new TypeError("UTC instants must contain a valid date and time.");
  }

  return date.toISOString() as UtcInstant;
}

export function dateRange(
  startsAt: Date | string,
  endsBefore: Date | string,
): DateRange {
  const normalizedStart = utcInstant(startsAt);
  const normalizedEnd = utcInstant(endsBefore);

  if (normalizedStart >= normalizedEnd) {
    throw new RangeError("Date ranges must end after they start.");
  }

  return Object.freeze({
    startsAt: normalizedStart,
    endsBefore: normalizedEnd,
  });
}
