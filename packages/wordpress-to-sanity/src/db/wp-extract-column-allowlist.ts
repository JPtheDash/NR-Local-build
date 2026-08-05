import {
  WP_POSTMETA_EXTRACT_COLUMNS,
  WP_POSTMETA_POST_ID_COLUMN,
  WP_POSTS_EXTRACT_COLUMNS,
  WP_POSTS_PRIMARY_KEY_COLUMN,
  WP_TAXONOMY_EXTRACT_FIELDS,
  type WpPostmetaExtractColumn,
  type WpPostsExtractColumn,
  type WpTaxonomyExtractField,
  type WpTaxonomyFieldSelection,
} from "#/db/wp-extract-columns";
import {
  WP_POSTMETA,
  WP_POSTS,
  WP_TAXONOMY_EXTRACT_LABEL,
} from "#/db/wp-tables";

export type {
  WpPostmetaExtractColumn,
  WpPostsExtractColumn,
  WpTaxonomyExtractField,
  WpTaxonomyFieldSelection,
};

const WP_POSTS_COLUMN_SET = new Set<string>(WP_POSTS_EXTRACT_COLUMNS);
const WP_POSTMETA_COLUMN_SET = new Set<string>(WP_POSTMETA_EXTRACT_COLUMNS);
const WP_TAXONOMY_FIELD_SET = new Set<string>(WP_TAXONOMY_EXTRACT_FIELDS);

export type WpPostsColumnSelection =
  | readonly WpPostsExtractColumn[]
  | Partial<Record<WpPostsExtractColumn, boolean>>;

export type WpPostmetaColumnSelection =
  | readonly WpPostmetaExtractColumn[]
  | Partial<Record<WpPostmetaExtractColumn, boolean>>;

function columnsFromRecord<T extends string>(
  record: Partial<Record<T, boolean>>,
): T[] {
  const out: T[] = [];
  for (const [key, selected] of Object.entries(record)) {
    if (selected) {
      out.push(key as T);
    }
  }
  return out;
}

function assertAllowlistedColumns(
  tableLabel: string,
  columns: readonly string[],
  allowlist: Set<string>,
): void {
  for (const column of columns) {
    if (!allowlist.has(column)) {
      throw new Error(
        `Unknown ${tableLabel} column "${column}". Allowed: ${[...allowlist].join(", ")}`,
      );
    }
  }
}

function resolveColumnSelection<T extends string>(
  input: readonly T[] | Partial<Record<T, boolean>>,
  allowlist: Set<string>,
  tableLabel: string,
): T[] {
  let resolved: T[];
  if (Array.isArray(input)) {
    resolved = [...input];
  } else {
    resolved = columnsFromRecord(input as Partial<Record<T, boolean>>);
  }
  assertAllowlistedColumns(tableLabel, resolved, allowlist);
  return resolved;
}

export function assertAllowlistedPostColumn(column: string): void {
  assertAllowlistedColumns(WP_POSTS, [column], WP_POSTS_COLUMN_SET);
}

export function parsePostsColumnSelection(
  input?: WpPostsColumnSelection,
): readonly WpPostsExtractColumn[] {
  if (input === undefined) {
    return WP_POSTS_EXTRACT_COLUMNS;
  }
  const resolved = resolveColumnSelection(input, WP_POSTS_COLUMN_SET, WP_POSTS);
  if (!resolved.includes(WP_POSTS_PRIMARY_KEY_COLUMN)) {
    resolved.unshift(WP_POSTS_PRIMARY_KEY_COLUMN);
  }
  return resolved;
}

/** Referenced posts: omit `post.columns` in relation select to skip the nested `post` object (meta-only). */
export function parsePostsColumnSelectionForPostRef(
  input?: WpPostsColumnSelection,
): {
  includePost: boolean;
  postColumns: readonly WpPostsExtractColumn[];
} {
  if (input === undefined) {
    return { includePost: false, postColumns: [] };
  }
  const resolved = resolveColumnSelection(input, WP_POSTS_COLUMN_SET, WP_POSTS);
  if (resolved.length === 0) {
    return { includePost: false, postColumns: [] };
  }
  if (!resolved.includes(WP_POSTS_PRIMARY_KEY_COLUMN)) {
    resolved.unshift(WP_POSTS_PRIMARY_KEY_COLUMN);
  }
  return { includePost: true, postColumns: resolved };
}

export function parsePostmetaColumnSelection(
  input?: WpPostmetaColumnSelection,
): readonly WpPostmetaExtractColumn[] {
  if (input === undefined) {
    return WP_POSTMETA_EXTRACT_COLUMNS;
  }
  const resolved = resolveColumnSelection(
    input,
    WP_POSTMETA_COLUMN_SET,
    WP_POSTMETA,
  );
  if (!resolved.includes(WP_POSTMETA_POST_ID_COLUMN)) {
    resolved.unshift(WP_POSTMETA_POST_ID_COLUMN);
  }
  return resolved;
}

export function parseTaxonomyFieldSelection(
  input?: WpTaxonomyFieldSelection,
): readonly WpTaxonomyExtractField[] {
  if (input === undefined) {
    return WP_TAXONOMY_EXTRACT_FIELDS;
  }
  return resolveColumnSelection(
    input,
    WP_TAXONOMY_FIELD_SET,
    WP_TAXONOMY_EXTRACT_LABEL,
  );
}

function assertNonEmptyMetaKeys(metaKeys: readonly string[]): void {
  for (const key of metaKeys) {
    if (typeof key !== "string" || key.length === 0) {
      throw new Error(
        `${WP_POSTMETA}.metaKeys entries must be non-empty strings`,
      );
    }
  }
}

export function parsePostmetaKeySelection(
  metaKeys: readonly string[] | undefined,
): readonly string[] | undefined {
  if (metaKeys === undefined || metaKeys.length === 0) {
    return undefined;
  }
  assertNonEmptyMetaKeys(metaKeys);
  return metaKeys;
}

/** Taxonomy names are not a fixed allowlist (custom taxonomies exist); just validate non-empty strings. */
export function parseTaxonomyNameSelection(
  taxonomies: readonly string[] | undefined,
): readonly string[] | undefined {
  if (taxonomies === undefined || taxonomies.length === 0) {
    return undefined;
  }
  for (const name of taxonomies) {
    if (typeof name !== "string" || name.length === 0) {
      throw new Error("taxonomy names must be non-empty strings");
    }
  }
  return taxonomies;
}

export function buildBacktickColumnList(columns: readonly string[]): string {
  return columns.map((column) => `\`${column}\``).join(", ");
}
