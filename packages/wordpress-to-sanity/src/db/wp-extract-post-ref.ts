import {
  parsePostmetaKeySelection,
  parsePostsColumnSelection,
  parsePostsColumnSelectionForPostRef,
  type WpPostmetaColumnSelection,
  type WpPostsColumnSelection,
} from "#/db/wp-extract-column-allowlist";
import {
  WP_POSTMETA_META_KEY_COLUMN,
  WP_POSTMETA_META_VALUE_COLUMN,
  WP_POSTS_PRIMARY_KEY_COLUMN,
  type WpPostsExtractColumn,
} from "#/db/wp-extract-columns";

type WpExtractRow = Readonly<Record<string, unknown>>;

const RESERVED_POST_REF_OUTPUT_KEYS = new Set(["post", "meta", "taxonomy"]);

export type WpPostmetaPostRefExtractOptions = {
  sourceMetaKey: string;
  outputKey: string;
  /** When true, load all allowlisted wp_posts columns and all postmeta for the referenced post. */
  fetchAllReferencedPost?: boolean;
  postColumns?: WpPostsColumnSelection;
  postmeta?: {
    columns?: WpPostmetaColumnSelection;
    metaKeys?: readonly string[];
    chunkSize?: number;
  };
};

export type ParsedWpPostmetaPostRef = {
  sourceMetaKey: string;
  outputKey: string;
  includePost: boolean;
  postColumns: readonly WpPostsExtractColumn[];
  includeMeta: boolean;
  metaKeys: readonly string[] | undefined;
};

export type ParsePostmetaPostRefSkipped = {
  outputKey: string;
  reason: string;
};
export function parseMetaValueToPostId(value: unknown): number | undefined {
  if (value === null || value === undefined) {
    return undefined;
  }
  if (typeof value === "number") {
    if (Number.isInteger(value) && value > 0) {
      return value;
    }
    return undefined;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.length === 0 || !/^\d+$/.test(trimmed)) {
      return undefined;
    }
    const parsed = Number.parseInt(trimmed, 10);
    if (parsed > 0) {
      return parsed;
    }
  }
  return undefined;
}

export function parsePostmetaPostRefConfigs(
  postRefs: readonly WpPostmetaPostRefExtractOptions[] | undefined,
): {
  parsed: readonly ParsedWpPostmetaPostRef[];
  skipped: readonly ParsePostmetaPostRefSkipped[];
} {
  if (postRefs === undefined || postRefs.length === 0) {
    return { parsed: [], skipped: [] };
  }
  const outputKeys = new Set<string>();
  const sourceMetaKeys = new Set<string>();
  const parsed: ParsedWpPostmetaPostRef[] = [];
  const skipped: ParsePostmetaPostRefSkipped[] = [];
  for (const ref of postRefs) {
    if (ref.sourceMetaKey.length === 0) {
      skipped.push({
        outputKey: ref.outputKey || "(empty)",
        reason: "postRefs.sourceMetaKey must be non-empty",
      });
      continue;
    }
    if (ref.outputKey.length === 0) {
      skipped.push({
        outputKey: "(empty)",
        reason: "postRefs.outputKey must be non-empty",
      });
      continue;
    }
    if (RESERVED_POST_REF_OUTPUT_KEYS.has(ref.outputKey)) {
      skipped.push({
        outputKey: ref.outputKey,
        reason: `postRefs.outputKey "${ref.outputKey}" is reserved`,
      });
      continue;
    }
    if (outputKeys.has(ref.outputKey)) {
      skipped.push({
        outputKey: ref.outputKey,
        reason: `Duplicate postRefs.outputKey "${ref.outputKey}"`,
      });
      continue;
    }
    if (sourceMetaKeys.has(ref.sourceMetaKey)) {
      skipped.push({
        outputKey: ref.outputKey,
        reason: `Duplicate postRefs.sourceMetaKey "${ref.sourceMetaKey}"`,
      });
      continue;
    }
    outputKeys.add(ref.outputKey);
    sourceMetaKeys.add(ref.sourceMetaKey);
    if (ref.fetchAllReferencedPost === true) {
      parsed.push({
        sourceMetaKey: ref.sourceMetaKey,
        outputKey: ref.outputKey,
        includePost: true,
        postColumns: parsePostsColumnSelection(undefined),
        includeMeta: true,
        metaKeys: undefined,
      });
      continue;
    }
    const includeMeta = ref.postmeta !== undefined;
    const metaKeys = parsePostmetaKeySelection(ref.postmeta?.metaKeys);
    const { includePost, postColumns } = parsePostsColumnSelectionForPostRef(
      ref.postColumns,
    );
    if (!includePost && !includeMeta) {
      skipped.push({
        outputKey: ref.outputKey,
        reason:
          "postRefs must request postColumns, postmeta, or fetchAllReferencedPost",
      });
      continue;
    }
    parsed.push({
      sourceMetaKey: ref.sourceMetaKey,
      outputKey: ref.outputKey,
      includePost,
      postColumns,
      includeMeta,
      metaKeys,
    });
  }
  return { parsed, skipped };
}
export function mergePostRefSourceMetaKeysForParentFetch(
  baseMetaKeys: readonly string[] | undefined,
  postRefs: readonly ParsedWpPostmetaPostRef[],
): readonly string[] | undefined {
  if (postRefs.length === 0) {
    return baseMetaKeys;
  }
  if (baseMetaKeys === undefined) {
    return undefined;
  }
  const seen = new Set<string>(baseMetaKeys);
  const merged = [...baseMetaKeys];
  for (const ref of postRefs) {
    if (!seen.has(ref.sourceMetaKey)) {
      seen.add(ref.sourceMetaKey);
      merged.push(ref.sourceMetaKey);
    }
  }
  return merged;
}
export function getPostIdFromPostmetaRows(
  postmetaRows: readonly WpExtractRow[],
  sourceMetaKey: string,
): number | undefined {
  for (const row of postmetaRows) {
    const key = row[WP_POSTMETA_META_KEY_COLUMN];
    if (key !== sourceMetaKey) {
      continue;
    }
    return parseMetaValueToPostId(row[WP_POSTMETA_META_VALUE_COLUMN]);
  }
  return undefined;
}
export function collectReferencedPostIds(
  postmetaByPostId: ReadonlyMap<number, readonly WpExtractRow[]>,
  parentPostIds: readonly number[],
  postRefs: readonly ParsedWpPostmetaPostRef[],
): number[] {
  const ids = new Set<number>();
  for (const parentPostId of parentPostIds) {
    const rows = postmetaByPostId.get(parentPostId) ?? [];
    for (const ref of postRefs) {
      const referencedId = getPostIdFromPostmetaRows(rows, ref.sourceMetaKey);
      if (referencedId !== undefined) {
        ids.add(referencedId);
      }
    }
  }
  return [...ids].sort((a, b) => a - b);
}
export function unionPostColumnsFromPostRefs(
  postRefs: readonly ParsedWpPostmetaPostRef[],
): readonly WpPostsExtractColumn[] {
  const seen = new Set<WpPostsExtractColumn>();
  const union: WpPostsExtractColumn[] = [];
  for (const ref of postRefs) {
    if (!ref.includePost) {
      continue;
    }
    for (const column of ref.postColumns) {
      if (!seen.has(column)) {
        seen.add(column);
        union.push(column);
      }
    }
  }
  if (union.length === 0 && postRefs.some((ref) => ref.includeMeta)) {
    return [WP_POSTS_PRIMARY_KEY_COLUMN];
  }
  return union;
}
export function unionMetaKeysFromPostRefs(
  postRefs: readonly ParsedWpPostmetaPostRef[],
): readonly string[] | undefined {
  const keys = new Set<string>();
  let anyRestricted = false;
  for (const ref of postRefs) {
    if (ref.metaKeys === undefined) {
      continue;
    }
    anyRestricted = true;
    for (const key of ref.metaKeys) {
      keys.add(key);
    }
  }
  if (!anyRestricted) {
    return undefined;
  }
  return [...keys].sort();
}
