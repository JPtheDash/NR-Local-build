import {
  WP_POSTMETA_META_KEY_COLUMN,
  WP_POSTMETA_META_VALUE_COLUMN,
  WP_POSTS_PRIMARY_KEY_COLUMN,
  WP_POST_EXTRACT_OUTPUT_ID_KEY,
  WP_TAXONOMY_NAME_FIELD,
  type WpPostsExtractColumn,
  type WpTaxonomyExtractField,
} from "#/db/wp-extract-columns";
import { getPostIdFromPostmetaRows } from "#/db/wp-extract-post-ref";
type WpExtractRow = Readonly<Record<string, unknown>>;

export type WpNestedExtractItem = {
  post?: Record<string, unknown>;
  meta?: Record<string, unknown>;
  taxonomy?: readonly Record<string, unknown>[];
};

export type WpPostExtractItem = {
  post: Record<string, unknown>;
  meta?: Record<string, unknown>;
  metaReferences?: Record<string, unknown>;
  taxonomy?: readonly Record<string, unknown>[];
  /** Projection-layer outputs (metaResolvers), grouped under one key. */
  projection?: Record<string, unknown>;
} & Record<string, unknown>;

export type WpTermExtractItem = {
  term: Record<string, unknown>;
};

export type WpExtractItem = WpPostExtractItem | WpTermExtractItem;

export function isPostExtractItem(
  item: WpExtractItem,
): item is WpPostExtractItem {
  return "post" in item;
}

export function isTermExtractItem(
  item: WpExtractItem,
): item is WpTermExtractItem {
  return "term" in item;
}

export type WpPostTypeExtractOutput = {
  postType: string;
  limit?: number;
  items: readonly WpExtractItem[];
};

type WpLoadedPostRef = {
  sourceMetaKey: string;
  outputKey: string;
  includePost: boolean;
  postColumns: readonly WpPostsExtractColumn[];
  includeMeta: boolean;
  metaKeys: readonly string[] | undefined;
  postsById: ReadonlyMap<number, WpExtractRow>;
  postmetaByPostId: ReadonlyMap<number, readonly WpExtractRow[]>;
};

function normalizeRowValue(value: unknown): unknown {
  if (value instanceof Date) {
    return value.toISOString();
  }
  return value;
}

function postIdFromRow(row: WpExtractRow): number | undefined {
  const raw = row[WP_POSTS_PRIMARY_KEY_COLUMN];
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return raw;
  }
  if (typeof raw === "string" && raw.length > 0) {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return undefined;
}

function rowToPostRecord(
  row: WpExtractRow,
  postColumns: readonly WpPostsExtractColumn[],
): Record<string, unknown> {
  const post: Record<string, unknown> = {};
  const postId = postIdFromRow(row);
  if (postId !== undefined) {
    post[WP_POST_EXTRACT_OUTPUT_ID_KEY] = postId;
  }
  for (const column of postColumns) {
    if (column === WP_POSTS_PRIMARY_KEY_COLUMN) {
      continue;
    }
    if (!(column in row)) {
      continue;
    }
    post[column] = normalizeRowValue(row[column]);
  }
  return post;
}

function rowsToMetaRecord(
  postmetaRows: readonly WpExtractRow[],
  metaKeys: readonly string[] | undefined,
): Record<string, unknown> {
  const valuesByKey = new Map<string, unknown>();
  for (const row of postmetaRows) {
    const key = row[WP_POSTMETA_META_KEY_COLUMN];
    if (typeof key !== "string" || key.length === 0) {
      continue;
    }
    valuesByKey.set(key, normalizeRowValue(row[WP_POSTMETA_META_VALUE_COLUMN]));
  }
  if (metaKeys === undefined) {
    return Object.fromEntries(valuesByKey);
  }
  const meta: Record<string, unknown> = {};
  for (const key of metaKeys) {
    if (valuesByKey.has(key)) {
      meta[key] = valuesByKey.get(key);
    }
  }
  return meta;
}

function rowToTaxonomyRecord(
  row: WpExtractRow,
  taxonomyFields: readonly WpTaxonomyExtractField[],
): Record<string, unknown> {
  const term: Record<string, unknown> = {};
  for (const field of taxonomyFields) {
    if (!(field in row)) {
      continue;
    }
    term[field] = normalizeRowValue(row[field]);
  }
  return term;
}

function rowsToTaxonomyRecords(
  taxonomyRows: readonly WpExtractRow[],
  taxonomyFields: readonly WpTaxonomyExtractField[],
): Record<string, unknown>[] {
  return taxonomyRows.map((row) => rowToTaxonomyRecord(row, taxonomyFields));
}

function filterRowsByTaxonomyName(
  taxonomyRows: readonly WpExtractRow[],
  taxonomyNames: readonly string[] | undefined,
): readonly WpExtractRow[] {
  if (taxonomyNames === undefined) {
    return taxonomyRows;
  }
  return taxonomyRows.filter((row) => {
    const name = row[WP_TAXONOMY_NAME_FIELD];
    return typeof name === "string" && taxonomyNames.includes(name);
  });
}

export function buildWpNestedExtractItem(args: {
  postId: number;
  postsById: ReadonlyMap<number, WpExtractRow>;
  postmetaByPostId: ReadonlyMap<number, readonly WpExtractRow[]>;
  includePost: boolean;
  postColumns: readonly WpPostsExtractColumn[];
  includeMeta: boolean;
  metaKeys?: readonly string[];
  includeTaxonomy?: boolean;
  taxonomyFields?: readonly WpTaxonomyExtractField[];
  taxonomyNames?: readonly string[];
  taxonomyByPostId?: ReadonlyMap<number, readonly WpExtractRow[]>;
}): WpNestedExtractItem | undefined {
  const postRow = args.postsById.get(args.postId);
  if (postRow === undefined) {
    return undefined;
  }
  const nested: WpNestedExtractItem = {};
  if (args.includePost) {
    nested.post = rowToPostRecord(postRow, args.postColumns);
  }
  if (args.includeMeta) {
    nested.meta = rowsToMetaRecord(
      args.postmetaByPostId.get(args.postId) ?? [],
      args.metaKeys,
    );
  }
  if (args.includeTaxonomy && args.taxonomyFields !== undefined) {
    const taxonomyRows = filterRowsByTaxonomyName(
      args.taxonomyByPostId?.get(args.postId) ?? [],
      args.taxonomyNames,
    );
    nested.taxonomy = rowsToTaxonomyRecords(taxonomyRows, args.taxonomyFields);
  }
  if (
    nested.post === undefined &&
    nested.meta === undefined &&
    nested.taxonomy === undefined
  ) {
    return undefined;
  }
  return nested;
}

function nestedItemFromPostRef(
  ref: WpLoadedPostRef,
  referencedPostId: number,
): WpNestedExtractItem | undefined {
  return buildWpNestedExtractItem({
    postId: referencedPostId,
    postsById: ref.postsById,
    postmetaByPostId: ref.postmetaByPostId,
    includePost: ref.includePost,
    postColumns: ref.postColumns,
    includeMeta: ref.includeMeta,
    metaKeys: ref.metaKeys,
  });
}

/** Meta-only relations omit the `{ meta }` wrapper; post (+ meta) keep `{ post, meta }`. */
function shapeRelatedPostForParentMeta(
  nested: WpNestedExtractItem,
): Record<string, unknown> {
  if (nested.post === undefined && nested.meta !== undefined) {
    return nested.meta;
  }
  const shaped: Record<string, unknown> = {};
  if (nested.post !== undefined) {
    shaped.post = nested.post;
  }
  if (nested.meta !== undefined) {
    shaped.meta = nested.meta;
  }
  return shaped;
}

function ensureMetaReferences(
  item: WpPostExtractItem,
): Record<string, unknown> {
  if (item.metaReferences === undefined) {
    item.metaReferences = {};
  }
  return item.metaReferences;
}

function attachMetaReferencesToItem(
  item: WpPostExtractItem,
  parentPostmetaRows: readonly WpExtractRow[],
  postRefs: readonly WpLoadedPostRef[],
): void {
  const metaReferences = ensureMetaReferences(item);
  for (const ref of postRefs) {
    const referencedPostId = getPostIdFromPostmetaRows(
      parentPostmetaRows,
      ref.sourceMetaKey,
    );
    if (referencedPostId === undefined) {
      metaReferences[ref.outputKey] = null;
      continue;
    }
    const nested = nestedItemFromPostRef(ref, referencedPostId);
    if (nested === undefined) {
      metaReferences[ref.outputKey] = null;
      continue;
    }
    metaReferences[ref.outputKey] = shapeRelatedPostForParentMeta(nested);
  }
}

function rowToTermRecord(
  row: WpExtractRow,
  termFields: readonly WpTaxonomyExtractField[],
): Record<string, unknown> {
  const term: Record<string, unknown> = {};
  for (const field of termFields) {
    if (!(field in row)) {
      continue;
    }
    term[field] = normalizeRowValue(row[field]);
  }
  return term;
}

/** Project a fetched term row (keyed by term_id) into a record of the requested fields. */
export function buildWpTermRecord(
  termRow: WpExtractRow,
  termFields: readonly WpTaxonomyExtractField[],
): Record<string, unknown> {
  return rowToTermRecord(termRow, termFields);
}

export function buildWpTermTaxonomyExtractOutput(args: {
  taxonomy: string;
  limit?: number;
  termRows: readonly WpExtractRow[];
  termFields: readonly WpTaxonomyExtractField[];
}): { taxonomy: string; limit?: number; items: readonly WpTermExtractItem[] } {
  const items: WpTermExtractItem[] = [];
  for (const row of args.termRows) {
    items.push({ term: rowToTermRecord(row, args.termFields) });
  }
  return {
    taxonomy: args.taxonomy,
    ...(args.limit !== undefined ? { limit: args.limit } : {}),
    items,
  };
}

export function buildWpPostTypeExtractOutput(args: {
  postType: string;
  limit?: number;
  posts: readonly WpExtractRow[];
  postColumns: readonly WpPostsExtractColumn[];
  includeMeta: boolean;
  metaKeys?: readonly string[];
  includeTaxonomy: boolean;
  taxonomyFields?: readonly WpTaxonomyExtractField[];
  postmetaByPostId: ReadonlyMap<number, readonly WpExtractRow[]>;
  taxonomyByPostId: ReadonlyMap<number, readonly WpExtractRow[]>;
  postRefs?: readonly WpLoadedPostRef[];
}): WpPostTypeExtractOutput {
  const items: WpExtractItem[] = [];
  const postRefs = args.postRefs ?? [];
  for (const postRow of args.posts) {
    const postId = postIdFromRow(postRow);
    if (postId === undefined) {
      continue;
    }
    const parentPostmetaRows = args.postmetaByPostId.get(postId) ?? [];
    const item: WpExtractItem = {
      post: rowToPostRecord(postRow, args.postColumns),
    };
    if (args.includeMeta) {
      item.meta = rowsToMetaRecord(parentPostmetaRows, args.metaKeys);
    }
    if (args.includeTaxonomy && args.taxonomyFields !== undefined) {
      item.taxonomy = rowsToTaxonomyRecords(
        args.taxonomyByPostId.get(postId) ?? [],
        args.taxonomyFields,
      );
    }
    if (postRefs.length > 0) {
      attachMetaReferencesToItem(item, parentPostmetaRows, postRefs);
    }
    items.push(item);
  }
  return {
    postType: args.postType,
    ...(args.limit !== undefined ? { limit: args.limit } : {}),
    items,
  };
}
