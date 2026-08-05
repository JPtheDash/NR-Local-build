import type { WpExtractItem } from "#/db/wp-extract-output";
import { isPostExtractItem, isTermExtractItem } from "#/db/wp-extract-output";
import { WP_POST_EXTRACT_OUTPUT_ID_KEY } from "#/db/wp-extract-columns";
import { WP_TERMS_PRIMARY_KEY_COLUMN } from "#/db/wp-extract-columns";

export type { WpExtractItem } from "#/db/wp-extract-output";

export function getWpPostId(item: WpExtractItem): number {
  if (!isPostExtractItem(item)) {
    throw new Error("Extract item is missing post id");
  }
  const raw = item.post[WP_POST_EXTRACT_OUTPUT_ID_KEY];
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return raw;
  }
  throw new Error("Extract item is missing post id");
}

export function getWpTermId(item: WpExtractItem): number {
  if (!isTermExtractItem(item)) {
    throw new Error("Extract item is missing term id");
  }
  const raw = item.term[WP_TERMS_PRIMARY_KEY_COLUMN];
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return raw;
  }
  if (typeof raw === "string" && raw.length > 0) {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  throw new Error("Extract item is missing term id");
}

/** Read a `term` string field; returns `undefined` when missing or empty. */
export function getTermField(
  item: WpExtractItem,
  key: string,
): string | undefined {
  if (!isTermExtractItem(item)) {
    return undefined;
  }
  return getNonEmptyString(item.term, key);
}

/** Read a string field; returns `undefined` when missing or empty. */
export function getNonEmptyString(
  record: Record<string, unknown> | undefined,
  key: string,
): string | undefined {
  if (record === undefined) {
    return undefined;
  }
  const value = record[key];
  if (typeof value === "string" && value.length > 0) {
    return value;
  }
  return undefined;
}

/** Read a `meta` string field; returns `undefined` when missing or empty. */
export function getMetaField(
  item: WpExtractItem,
  key: string,
): string | undefined {
  if (!isPostExtractItem(item)) {
    return undefined;
  }
  return getNonEmptyString(item.meta, key);
}

/** Read a nested meta-reference string field; `undefined` when missing or empty. */
export function getMetaReferenceField(
  item: WpExtractItem,
  referenceKey: string,
  metaKey: string,
): string | undefined {
  if (!isPostExtractItem(item)) {
    return undefined;
  }
  const reference = item.metaReferences?.[referenceKey];
  if (
    reference === undefined ||
    typeof reference !== "object" ||
    reference === null
  ) {
    return undefined;
  }
  const record = reference as Record<string, unknown>;
  const nestedMeta = record.meta;
  if (nestedMeta !== undefined && typeof nestedMeta === "object") {
    return getNonEmptyString(nestedMeta as Record<string, unknown>, metaKey);
  }
  return getNonEmptyString(record, metaKey);
}

/** Read a projection-layer (metaResolver) output by its key; `undefined` when absent. */
export function getProjectionValue(item: WpExtractItem, key: string): unknown {
  if (!isPostExtractItem(item)) {
    return undefined;
  }
  return item.projection?.[key];
}

/** Read a `post` string field; returns `undefined` when missing or empty. */
export function getPostField(
  item: WpExtractItem,
  key: string,
): string | undefined {
  if (!isPostExtractItem(item)) {
    return undefined;
  }
  return getNonEmptyString(item.post, key);
}

/** Trim a value, collapsing missing/blank to `null`. */
export function trimToNull(value: string | undefined): string | null {
  if (value === undefined) {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  return trimmed;
}
