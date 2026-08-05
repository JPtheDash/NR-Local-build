import { unserialize } from "php-serialize";

export function parsePhpSerializedMetaValue(
  value: unknown,
): unknown | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return undefined;
  }
  try {
    return unserialize(trimmed);
  } catch {
    return undefined;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function normalizePhpParsedList(
  value: unknown,
): readonly unknown[] | undefined {
  if (Array.isArray(value)) {
    return value;
  }
  if (!isPlainObject(value)) {
    return undefined;
  }
  const keys = Object.keys(value);
  if (keys.length === 0) {
    return [];
  }
  if (!keys.every((key) => /^\d+$/.test(key))) {
    return undefined;
  }
  return keys
    .sort((a, b) => Number.parseInt(a, 10) - Number.parseInt(b, 10))
    .map((key) => value[key]);
}
