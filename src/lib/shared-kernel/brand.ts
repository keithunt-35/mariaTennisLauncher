declare const brand: unique symbol;

export type Brand<Value, Name extends string> = Value & {
  readonly [brand]: Name;
};

export type EntityId<EntityName extends string> = Brand<
  string,
  `${EntityName}Id`
>;

export function entityId<EntityName extends string>(
  value: string,
): EntityId<EntityName> {
  const normalized = value.trim();

  if (normalized.length === 0) {
    throw new TypeError("Entity identifiers cannot be empty.");
  }

  return normalized as EntityId<EntityName>;
}
