const redacted = "[REDACTED]";
const sensitiveKeyPattern =
  /password|passphrase|secret|token|authorization|cookie|session|emergency.?contact|payment.?note/i;

export function redactMetadata(value: unknown): unknown {
  return redactValue(value, new WeakSet<object>(), 0);
}

function redactValue(
  value: unknown,
  seen: WeakSet<object>,
  depth: number,
): unknown {
  if (typeof value === "string") {
    return redactString(value);
  }

  if (
    value === null ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  if (typeof value === "bigint") {
    return value.toString();
  }

  if (typeof value === "undefined") {
    return undefined;
  }

  if (typeof value === "function" || typeof value === "symbol") {
    return String(value);
  }

  if (depth >= 6) {
    return "[MAX_DEPTH]";
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (value instanceof Error) {
    return {
      name: value.name,
      message: redactString(value.message),
      ...(value.stack === undefined
        ? {}
        : { stack: redactString(value.stack) }),
    };
  }

  if (seen.has(value)) {
    return "[CIRCULAR]";
  }

  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, seen, depth + 1));
  }

  const output: Record<string, unknown> = {};

  for (const [key, entry] of Object.entries(value)) {
    output[key] = sensitiveKeyPattern.test(key)
      ? redacted
      : redactValue(entry, seen, depth + 1);
  }

  return output;
}

function redactString(value: string): string {
  return value
    .replace(/(bearer\s+)[^\s,;]+/gi, `$1${redacted}`)
    .replace(/(postgres(?:ql)?:\/\/[^:\s/]+:)[^@\s/]+@/gi, `$1${redacted}@`)
    .replace(/([?&](?:password|token|secret)=)[^&\s]+/gi, `$1${redacted}`);
}
