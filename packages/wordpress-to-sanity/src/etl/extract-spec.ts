import {
  parseTaxonomyFieldSelection,
  type WpPostsColumnSelection,
  type WpTaxonomyFieldSelection,
} from "#/db/wp-extract-column-allowlist";
import type { WpExtractPostOrderDirection } from "#/db/wp-extract-post-order";
import type { WpPostsExtractColumn } from "#/db/wp-extract-columns";
import type { WpMetaResolverConfig } from "#/db/wp-meta-resolver-types";
import type {
  ExtractWpPostTypeBundleOptions,
  WpPostmetaPostRefExtractOptions,
} from "#/db/wp-extract-posts";
import type {
  ExtractWpTermTaxonomyOptions,
  WpTermExtractOrderDirection,
} from "#/db/wp-extract-terms";
import type { MigrationExtractOptions } from "#/etl/extract-options";

/** Post-centric filter — rows from `wp_posts`. */
export type PostExtractFilter = {
  taxonomy?: never;
  postType?: string;
  postTypes?: readonly string[];
  postStatus?: string;
  limit?: number;
  assignedTerm?: { taxonomy: string; slug: string };
  /**
   * Restrict rows by exact column values — `WHERE <column> IN (...)`, ANDed
   * across columns. Keys are allowlisted `wp_posts` columns (e.g. `ID`,
   * `post_name`).
   */
  matches?: Partial<Record<WpPostsExtractColumn, readonly (string | number)[]>>;
  /** Allowlisted `wp_posts` column; defaults to `ID`. */
  orderBy?: WpPostsExtractColumn;
  /** Defaults to `asc`. */
  order?: WpExtractPostOrderDirection;
};

/** Term-centric filter — rows from `wp_terms` / `wp_term_taxonomy`. */
export type TermExtractFilter = {
  taxonomy: string;
  limit?: number;
  order?: WpTermExtractOrderDirection;
  postType?: never;
  postTypes?: never;
  postStatus?: never;
  assignedTerm?: never;
  orderBy?: never;
  matches?: never;
};

/** @deprecated Use `PostExtractFilter`. */
export type ExtractQueryFilter = PostExtractFilter;

/** Recursive select shape — mirrors extract item `post` / `meta` / `metaReferences` / `taxonomy`. */
export type PostSelect = {
  post?: { columns?: WpPostsColumnSelection };
  meta?: {
    keys?: readonly string[];
  };
  metaReferences?: readonly MetaReferenceSelect[];
  taxonomy?: {
    /** Omitted → all allowlisted term fields. */
    fields?: WpTaxonomyFieldSelection;
    /** Omitted → all taxonomies. Restricts to terms in these taxonomy types (e.g. `category`, `post_tag`). */
    types?: readonly string[];
  };
};

/** Follow a parent postmeta value (post ID) and project fields from the linked post. */
export type MetaReferenceSelect = {
  /** Parent postmeta key whose value is another post's ID. */
  fromMetaKey: string;
  /** Output property name under `metaReferences`; defaults to `fromMetaKey`. */
  as?: string;
  /** Omitted → all allowlisted post columns and all meta on the linked post. */
  select?: PostSelect;
};

export type ExtractQuerySelect = PostSelect;

export type PostExtractQuery = {
  filter: PostExtractFilter;
  /**
   * Post, meta, and taxonomy are always fetched; `select` only narrows them.
   * Provide `post` / `meta` / `taxonomy` to restrict columns / keys / fields;
   * omit any (or the whole `select`) to get all of that category.
   * `metaReferences` is opt-in — only resolved when listed.
   */
  select?: ExtractQuerySelect;
  /**
   * Keep one row per distinct post column value (highest `ID` wins).
   * Use when duplicate posts share the same value for a column (e.g. `post_name`).
   */
  uniqueByPostField?: WpPostsExtractColumn;
};

export type TermExtractQuery = {
  filter: TermExtractFilter;
  select: { term: { fields: WpTaxonomyFieldSelection } };
};

export type ExtractQuery = PostExtractQuery | TermExtractQuery;

export type ExtractProjection = {
  metaResolvers?: readonly WpMetaResolverConfig[];
};

export type ExtractSpec = {
  query: ExtractQuery;
  projection?: ExtractProjection;
};

/** Cannot use as `as` — they would collide with nested `{ post, meta }` on a reference. */
const RESERVED_META_REFERENCE_OUTPUT_KEYS = new Set([
  "post",
  "meta",
  "taxonomy",
]);

function isTermExtractQuery(query: ExtractQuery): query is TermExtractQuery {
  const { filter } = query;
  return (
    filter.taxonomy !== undefined &&
    filter.postType === undefined &&
    filter.postTypes === undefined
  );
}

function metaKeysFromPostSelect(
  select: PostSelect,
): readonly string[] | undefined {
  const keys = select.meta?.keys;
  if (keys === undefined || keys.length === 0) {
    return undefined;
  }
  return keys;
}

function referenceSelectHasFetchableData(select: PostSelect): boolean {
  if (select.post?.columns !== undefined) {
    return true;
  }
  if (select.meta !== undefined) {
    return true;
  }
  return false;
}

function metaReferenceOutputKey(reference: MetaReferenceSelect): string {
  const as = reference.as;
  if (as !== undefined && as.length > 0) {
    return as;
  }
  return reference.fromMetaKey;
}

function mapMetaReferenceToPostRef(
  reference: MetaReferenceSelect,
): WpPostmetaPostRefExtractOptions | undefined {
  const { fromMetaKey } = reference;
  const outputKey = metaReferenceOutputKey(reference);

  if (reference.select === undefined) {
    return {
      sourceMetaKey: fromMetaKey,
      outputKey,
      fetchAllReferencedPost: true,
    };
  }

  const select = reference.select;
  if (!referenceSelectHasFetchableData(select)) {
    return undefined;
  }

  const postColumns = select.post?.columns;
  const hasMetaBlock = select.meta !== undefined;
  const metaKeys = metaKeysFromPostSelect(select);

  return {
    sourceMetaKey: fromMetaKey,
    outputKey,
    ...(postColumns !== undefined ? { postColumns } : {}),
    ...(hasMetaBlock
      ? {
          postmeta: metaKeys !== undefined ? { metaKeys } : {},
        }
      : {}),
  };
}

function collectMetaReferencePostRefs(
  metaReferences: readonly MetaReferenceSelect[] | undefined,
): WpPostmetaPostRefExtractOptions[] {
  if (metaReferences === undefined || metaReferences.length === 0) {
    return [];
  }
  const outputKeys = new Set<string>();
  const refs: WpPostmetaPostRefExtractOptions[] = [];
  for (const reference of metaReferences) {
    const { fromMetaKey } = reference;
    const outputKey = metaReferenceOutputKey(reference);
    if (fromMetaKey.length === 0) {
      continue;
    }
    if (RESERVED_META_REFERENCE_OUTPUT_KEYS.has(outputKey)) {
      continue;
    }
    if (outputKeys.has(outputKey)) {
      continue;
    }
    const mapped = mapMetaReferenceToPostRef(reference);
    if (mapped === undefined) {
      continue;
    }
    outputKeys.add(outputKey);
    refs.push(mapped);
    refs.push(
      ...collectMetaReferencePostRefs(reference.select?.metaReferences),
    );
  }
  return refs;
}

function buildPostExtractOptions(
  spec: ExtractSpec & { query: PostExtractQuery },
): ExtractWpPostTypeBundleOptions {
  const { query, projection } = spec;
  const { filter } = query;
  const select = query.select ?? {};
  const columns = select.post?.columns;

  const postRefs = collectMetaReferencePostRefs(select.metaReferences);
  const parentMetaKeys = metaKeysFromPostSelect(select);

  return {
    ...filter,
    // post, meta, and taxonomy are always fetched; `select` only narrows each.
    ...(columns !== undefined ? { columns } : {}),
    ...(query.uniqueByPostField !== undefined
      ? { uniqueByPostField: query.uniqueByPostField }
      : {}),
    postmeta: {
      ...(parentMetaKeys !== undefined ? { metaKeys: parentMetaKeys } : {}),
    },
    taxonomy: {
      ...(select.taxonomy?.fields !== undefined
        ? { fields: select.taxonomy.fields }
        : {}),
      ...(select.taxonomy?.types !== undefined
        ? { types: select.taxonomy.types }
        : {}),
    },
    ...(postRefs.length > 0 ? { postRefs } : {}),
    ...(projection?.metaResolvers !== undefined
      ? { metaResolvers: projection.metaResolvers }
      : {}),
  };
}

function buildTermExtractOptions(
  spec: ExtractSpec & { query: TermExtractQuery },
): ExtractWpTermTaxonomyOptions {
  const { query } = spec;
  const { filter } = query;
  const termFields = parseTaxonomyFieldSelection(query.select.term.fields);

  return {
    taxonomy: filter.taxonomy,
    termFields,
    ...(filter.limit !== undefined ? { limit: filter.limit } : {}),
    ...(filter.order !== undefined ? { order: filter.order } : {}),
  };
}

export function buildExtractSpec(spec: ExtractSpec): MigrationExtractOptions {
  if (isTermExtractQuery(spec.query)) {
    return buildTermExtractOptions({ ...spec, query: spec.query });
  }
  return buildPostExtractOptions({ ...spec, query: spec.query });
}

export type { ExtractWpPostTypeBundleOptions } from "#/db/wp-extract-posts";
export type { ExtractWpTermTaxonomyOptions } from "#/db/wp-extract-terms";
export type { MigrationExtractOptions } from "#/etl/extract-options";
