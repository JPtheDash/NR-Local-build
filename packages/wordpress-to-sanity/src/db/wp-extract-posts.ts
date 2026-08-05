import type { Pool, RowDataPacket } from "mysql2/promise";

import { buildMysqlInClause } from "#/db/mysql-in-placeholders";
import {
  chunkReadonlyArray,
  DEFAULT_MYSQL_IN_CLAUSE_BATCH_SIZE,
} from "#/db/readonly-array-chunks";
import {
  buildWpPostTypeExtractOutput,
  type WpExtractItem,
} from "#/db/wp-extract-output";
import {
  assertAllowlistedPostColumn,
  parsePostmetaColumnSelection,
  parsePostmetaKeySelection,
  parsePostsColumnSelection,
  parseTaxonomyFieldSelection,
  parseTaxonomyNameSelection,
  buildBacktickColumnList,
  type WpPostmetaColumnSelection,
  type WpPostsColumnSelection,
  type WpTaxonomyFieldSelection,
} from "#/db/wp-extract-column-allowlist";
import {
  WP_POSTMETA_META_KEY_COLUMN,
  WP_POSTMETA_POST_ID_COLUMN,
  WP_POSTS_PRIMARY_KEY_COLUMN,
  WP_TAXONOMY_EXTRACT_FIELDS,
  type WpPostsExtractColumn,
  type WpTaxonomyExtractField,
} from "#/db/wp-extract-columns";
import {
  computeNextExtractKeysetCursor,
  resolveExtractPostOrder,
  buildExtractKeysetCursorSql,
  buildExtractOrderSqlClause,
  type WpExtractKeysetCursor,
  type WpExtractPostOrderDirection,
} from "#/db/wp-extract-post-order";
import {
  collectReferencedPostIds,
  mergePostRefSourceMetaKeysForParentFetch,
  parsePostmetaPostRefConfigs,
  unionMetaKeysFromPostRefs,
  unionPostColumnsFromPostRefs,
  type WpPostmetaPostRefExtractOptions,
} from "#/db/wp-extract-post-ref";
import {
  applyMetaResolversToOutput,
  collectReferencedIdsFromMetaResolvers,
  collectReferencedTermIdsFromMetaResolvers,
  mergeMetaResolverSourceMetaKeysForParentFetch,
  metaResolversIncludeReferenceMeta,
  metaResolversIncludeReferenceTaxonomy,
  metaResolversIncludeTermReference,
  parseMetaResolverConfigs,
  unionMetaKeysFromMetaResolvers,
  unionPostColumnsFromMetaResolvers,
  unionTaxonomyFieldsFromMetaResolvers,
  unionTaxonomyNamesFromMetaResolvers,
  unionTermFieldsFromMetaResolvers,
} from "#/db/wp-meta-resolvers";
import type { WpMetaResolverConfig } from "#/db/wp-meta-resolver-types";
import {
  WP_POSTMETA,
  WP_POSTS,
  WP_TERM_RELATIONSHIPS,
  WP_TERM_TAXONOMY,
  WP_TERMS,
} from "#/db/wp-tables";
import { fetchWpTermsByIds, indexTermRowsById } from "#/db/wp-extract-terms";

export type { WpPostmetaPostRefExtractOptions } from "#/db/wp-extract-post-ref";

export type WpExtractRow = Readonly<RowDataPacket>;

export type FetchWpPostsByTypeOptions = {
  postType?: string;
  postTypes?: readonly string[];
  postStatus?: string;
  columns?: WpPostsColumnSelection;
  /** One row per field value; keeps the post with the largest `ID`. */
  uniqueByPostField?: WpPostsExtractColumn;
  limit?: number;
  assignedTerm?: { taxonomy: string; slug: string };
  /** Exact column-value allowlist — `WHERE <column> IN (...)`, ANDed across columns. */
  matches?: Partial<Record<WpPostsExtractColumn, readonly (string | number)[]>>;
  idMin?: number;
  idMax?: number;
  orderBy?: WpPostsExtractColumn;
  order?: WpExtractPostOrderDirection;
};

export type FetchWpPostIdsByKeysetPageResult = {
  ids: readonly number[];
  nextCursor: WpExtractKeysetCursor | null;
};

export type WpPostIdRange = { idMin: number; idMax: number };

export type WpPostChunkBoundary = WpPostIdRange & {
  startCursor: WpExtractKeysetCursor;
};

export type FetchWpPostmetaForPostIdsOptions = {
  columns?: WpPostmetaColumnSelection;
  metaKeys?: readonly string[];
  chunkSize?: number;
};

export type FetchWpTaxonomyRowsForPostIdsOptions = {
  includePostColumns?: WpPostsColumnSelection;
  fields?: WpTaxonomyFieldSelection;
  /** Omitted → all taxonomies. Restricts rows to `tt.taxonomy IN (...)`. */
  types?: readonly string[];
  chunkSize?: number;
};

export type ExtractWpPostTypeBundleOptions = FetchWpPostsByTypeOptions & {
  postmeta?: FetchWpPostmetaForPostIdsOptions;
  taxonomy?: FetchWpTaxonomyRowsForPostIdsOptions;
  postRefs?: readonly WpPostmetaPostRefExtractOptions[];
  metaResolvers?: readonly WpMetaResolverConfig[];
  chunkSize?: number;
};

export type { WpMetaResolverConfig } from "#/db/wp-meta-resolver-types";

export type FetchWpPostsByIdsOptions = {
  columns?: WpPostsColumnSelection;
  chunkSize?: number;
};

export type { WpExtractItem } from "#/db/wp-extract-output";

const WP_TAXONOMY_FIELD_TABLE_ALIAS: Record<
  WpTaxonomyExtractField,
  "t" | "tt"
> = {
  term_id: "t",
  name: "t",
  slug: "t",
  taxonomy: "tt",
  term_taxonomy_id: "tt",
  parent: "tt",
  count: "tt",
  description: "tt",
};

function sqlTaxonomyExtractSelectList(
  fields: readonly WpTaxonomyExtractField[] = WP_TAXONOMY_EXTRACT_FIELDS,
): string {
  return fields
    .map((field) => {
      const tableAlias = WP_TAXONOMY_FIELD_TABLE_ALIAS[field];
      return `${tableAlias}.\`${field}\` AS \`${field}\``;
    })
    .join(",\n        ");
}

function parseNumericId(raw: unknown): number | undefined {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return raw;
  }
  if (typeof raw === "bigint") {
    return Number(raw);
  }
  if (typeof raw === "string" && raw.length > 0) {
    const n = Number.parseInt(raw, 10);
    if (Number.isFinite(n)) {
      return n;
    }
  }
  return undefined;
}

function mergePostColumnSelections(
  first: readonly WpPostsExtractColumn[],
  second: readonly WpPostsExtractColumn[],
): readonly WpPostsExtractColumn[] {
  const seen = new Set<WpPostsExtractColumn>();
  const union: WpPostsExtractColumn[] = [];
  for (const column of [...first, ...second]) {
    if (!seen.has(column)) {
      seen.add(column);
      union.push(column);
    }
  }
  return union;
}

function unionMetaKeyAllowlists(
  first: readonly string[] | undefined,
  second: readonly string[] | undefined,
): readonly string[] | undefined {
  if (first === undefined && second === undefined) {
    return undefined;
  }
  const keys = new Set<string>([...(first ?? []), ...(second ?? [])]);
  return [...keys].sort();
}

function rowPostId(row: WpExtractRow): number | undefined {
  const raw =
    row[WP_POSTMETA_POST_ID_COLUMN] ?? row[WP_POSTS_PRIMARY_KEY_COLUMN];
  return parseNumericId(raw);
}

function groupRowsByPostId(
  rows: readonly WpExtractRow[],
): Map<number, WpExtractRow[]> {
  const map = new Map<number, WpExtractRow[]>();
  for (const row of rows) {
    const postId = rowPostId(row);
    if (postId === undefined) {
      continue;
    }
    const list = map.get(postId) ?? [];
    list.push(row);
    map.set(postId, list);
  }
  return map;
}

function groupPostsById(
  rows: readonly WpExtractRow[],
): Map<number, WpExtractRow> {
  const map = new Map<number, WpExtractRow>();
  for (const row of rows) {
    const postId = rowPostId(row);
    if (postId === undefined) {
      continue;
    }
    map.set(postId, row);
  }
  return map;
}

function collectPostIds(posts: readonly WpExtractRow[]): number[] {
  const ids: number[] = [];
  for (const row of posts) {
    const id = parseNumericId(row[WP_POSTS_PRIMARY_KEY_COLUMN]);
    if (id !== undefined) {
      ids.push(id);
    }
  }
  return ids;
}

function assertPositiveIntegerLimit(
  name: string,
  limit: number | undefined,
): void {
  if (limit === undefined) {
    return;
  }
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error(
      `${name} must be a positive integer (got: ${String(limit)})`,
    );
  }
}

function wpPostsAliasSelectList(
  columns: readonly WpPostsExtractColumn[],
): string {
  return columns.map((column) => `p.\`${column}\``).join(", ");
}

function resolvePostTypesForFetch(
  options: FetchWpPostsByTypeOptions,
): readonly string[] {
  const hasSingle =
    options.postType !== undefined && options.postType.trim().length > 0;
  const hasMulti =
    options.postTypes !== undefined && options.postTypes.length > 0;
  if (hasSingle === hasMulti) {
    throw new Error(
      "Set exactly one of postType or postTypes (non-empty) for WordPress post fetch",
    );
  }
  return hasSingle ? [options.postType!.trim()] : options.postTypes!;
}

function resolveBundlePostTypeField(
  options: ExtractWpPostTypeBundleOptions,
): string {
  if (options.postTypes !== undefined && options.postTypes.length > 0) {
    return options.postTypes.join("+");
  }
  if (options.postType !== undefined && options.postType.length > 0) {
    return options.postType;
  }
  throw new Error("postType or postTypes is required for extract bundle");
}

function buildWpTaxonomyExtractSql(
  postColumns: readonly WpPostsExtractColumn[],
  postIdsInClause: string,
  taxonomyFields: readonly WpTaxonomyExtractField[],
  taxonomyInClause?: string,
): string {
  const postSelect = wpPostsAliasSelectList(postColumns);
  const taxonomyFilterSql =
    taxonomyInClause !== undefined
      ? `\n      AND tt.\`taxonomy\` IN (${taxonomyInClause})`
      : "";
  return `
      SELECT
        ${postSelect},
        ${sqlTaxonomyExtractSelectList(taxonomyFields)}
      FROM \`${WP_POSTS}\` p
      INNER JOIN \`${WP_TERM_RELATIONSHIPS}\` tr ON p.\`${WP_POSTS_PRIMARY_KEY_COLUMN}\` = tr.\`object_id\`
      INNER JOIN \`${WP_TERM_TAXONOMY}\` tt ON tr.\`term_taxonomy_id\` = tt.\`term_taxonomy_id\`
      INNER JOIN \`${WP_TERMS}\` t ON tt.\`term_id\` = t.\`term_id\`
      WHERE p.\`${WP_POSTS_PRIMARY_KEY_COLUMN}\` IN (${postIdsInClause})${taxonomyFilterSql}
      ORDER BY p.\`${WP_POSTS_PRIMARY_KEY_COLUMN}\` ASC, tt.\`taxonomy\` ASC, t.\`term_id\` ASC
    `;
}

type WpPostsBaseFilter = {
  typeInClause: string;
  postIdAliased: string;
  binds: Record<string, string | number>;
  joins: string;
  idMinSql: string;
  idMaxSql: string;
  whereInSql: string;
  termFilterSql: string;
};

/** Column names are interpolated into SQL, so each must be allowlisted; values are bound. */
function buildPostColumnFilterSql(
  where:
    | Partial<Record<WpPostsExtractColumn, readonly (string | number)[]>>
    | undefined,
  binds: Record<string, string | number>,
): string {
  if (where === undefined) {
    return "";
  }
  let sql = "";
  let index = 0;
  for (const [column, values] of Object.entries(where)) {
    if (values === undefined || values.length === 0) {
      continue;
    }
    assertAllowlistedPostColumn(column);
    const { clause, binds: columnBinds } = buildMysqlInClause(
      `w${index}`,
      values,
    );
    Object.assign(binds, columnBinds);
    sql += ` AND p.\`${column}\` IN (${clause})`;
    index += 1;
  }
  return sql;
}

function buildWpPostsBaseFilter(
  options: FetchWpPostsByTypeOptions,
): WpPostsBaseFilter {
  assertPositiveIntegerLimit("limit", options.limit);
  const postTypes = resolvePostTypesForFetch(options);
  const { clause: typeInClause, binds: typeBinds } = buildMysqlInClause(
    "ptype",
    postTypes,
  );
  const binds: Record<string, string | number> = {
    postStatus: options.postStatus ?? "publish",
    ...typeBinds,
  };
  const postIdAliased = `p.\`${WP_POSTS_PRIMARY_KEY_COLUMN}\``;

  let joins = "";
  let termFilterSql = "";
  if (options.assignedTerm !== undefined) {
    binds.assignTaxonomy = options.assignedTerm.taxonomy;
    binds.assignSlug = options.assignedTerm.slug;
    joins = `
      INNER JOIN \`${WP_TERM_RELATIONSHIPS}\` tr ON ${postIdAliased} = tr.\`object_id\`
      INNER JOIN \`${WP_TERM_TAXONOMY}\` tt ON tr.\`term_taxonomy_id\` = tt.\`term_taxonomy_id\`
      INNER JOIN \`${WP_TERMS}\` t ON tt.\`term_id\` = t.\`term_id\`
    `;
    termFilterSql = `
      AND tt.\`taxonomy\` = :assignTaxonomy
      AND t.\`slug\` = :assignSlug`;
  }

  let idMinSql = "";
  if (options.idMin !== undefined) {
    binds.idMin = options.idMin;
    idMinSql = ` AND ${postIdAliased} >= :idMin`;
  }
  let idMaxSql = "";
  if (options.idMax !== undefined) {
    binds.idMax = options.idMax;
    idMaxSql = ` AND ${postIdAliased} <= :idMax`;
  }

  const whereInSql = buildPostColumnFilterSql(options.matches, binds);

  return {
    typeInClause,
    postIdAliased,
    binds,
    joins,
    idMinSql,
    idMaxSql,
    whereInSql,
    termFilterSql,
  };
}

function wpPostsDedupeJoin(
  dedupeColumn: WpPostsExtractColumn,
  filter: WpPostsBaseFilter,
): string {
  return `
    INNER JOIN (
      SELECT p.\`${dedupeColumn}\` AS dedupe_key, MAX(p.\`${WP_POSTS_PRIMARY_KEY_COLUMN}\`) AS max_id
      FROM \`${WP_POSTS}\` p
      ${filter.joins}
      WHERE p.\`post_type\` IN (${filter.typeInClause})
        AND p.\`post_status\` = :postStatus${filter.termFilterSql}${filter.whereInSql}
      GROUP BY p.\`${dedupeColumn}\`
    ) dedup ON p.\`${WP_POSTS_PRIMARY_KEY_COLUMN}\` = dedup.max_id`;
}

function wpPostsByTypeFromClause(
  filter: WpPostsBaseFilter,
  dedupeColumn: WpPostsExtractColumn | undefined,
  extraWhereSql = "",
): string {
  const dedupeJoin =
    dedupeColumn !== undefined ? wpPostsDedupeJoin(dedupeColumn, filter) : "";
  return `
    FROM \`${WP_POSTS}\` p
    ${dedupeJoin}
    ${filter.joins}
    WHERE p.\`post_type\` IN (${filter.typeInClause})
      AND p.\`post_status\` = :postStatus${filter.termFilterSql}${filter.idMinSql}${filter.idMaxSql}${filter.whereInSql}${extraWhereSql}`;
}

type ChunkQuery = {
  sql: string;
  binds: Record<string, string | number>;
};

async function queryRowsInPostIdChunks(
  pool: Pool,
  postIds: readonly number[],
  chunkSize: number,
  bindPrefix: string,
  buildChunkQuery: (
    clause: string,
    chunkBinds: Record<string, string | number>,
  ) => ChunkQuery,
): Promise<WpExtractRow[]> {
  const allRows: WpExtractRow[] = [];
  for (const chunk of chunkReadonlyArray(postIds, chunkSize)) {
    const { clause, binds } = buildMysqlInClause(bindPrefix, chunk);
    const { sql, binds: queryBinds } = buildChunkQuery(clause, binds);
    const [rows] = await pool.query<RowDataPacket[]>(sql, queryBinds);
    allRows.push(...(rows as WpExtractRow[]));
  }
  return allRows;
}

export async function countWpPostsByType(
  pool: Pool,
  options: FetchWpPostsByTypeOptions,
): Promise<number> {
  const filter = buildWpPostsBaseFilter(options);
  const countExpr =
    options.assignedTerm !== undefined
      ? `COUNT(DISTINCT ${filter.postIdAliased})`
      : "COUNT(*)";
  const sql = `
    SELECT ${countExpr} AS total${wpPostsByTypeFromClause(filter, options.uniqueByPostField)}
  `;
  const [rows] = await pool.query<RowDataPacket[]>(sql, filter.binds);
  return (
    parseNumericId(
      (rows[0] as { total: number | string | bigint } | undefined)?.total,
    ) ?? 0
  );
}

export async function fetchWpPostIdsByKeysetPage(
  pool: Pool,
  options: FetchWpPostsByTypeOptions,
  cursor: WpExtractKeysetCursor,
  pageSize: number,
): Promise<FetchWpPostIdsByKeysetPageResult> {
  const order = resolveExtractPostOrder(options);
  const filter = buildWpPostsBaseFilter(options);
  const keyset = buildExtractKeysetCursorSql("p", order, cursor);
  filter.binds = { ...filter.binds, ...keyset.binds, chunkLimit: pageSize };
  const orderColumnSelect =
    order.orderBy === WP_POSTS_PRIMARY_KEY_COLUMN
      ? ""
      : `, p.\`${order.orderBy}\` AS \`${order.orderBy}\``;
  const selectKeyword =
    options.assignedTerm !== undefined ? "SELECT DISTINCT" : "SELECT";
  const sql = `
    ${selectKeyword} ${filter.postIdAliased} AS id${orderColumnSelect}${wpPostsByTypeFromClause(filter, options.uniqueByPostField, keyset.sql)}
    ORDER BY ${buildExtractOrderSqlClause("p", order)}
    LIMIT :chunkLimit
  `;
  const [rows] = await pool.query<RowDataPacket[]>(sql, filter.binds);
  const typedRows = rows as Record<string, unknown>[];
  const ids = (typedRows as { id: number | string | bigint }[]).map(
    (row) => parseNumericId(row.id) ?? 0,
  );
  const nextCursor =
    typedRows.length > 0
      ? computeNextExtractKeysetCursor(typedRows[typedRows.length - 1]!, order)
      : null;
  return { ids, nextCursor };
}

export type PlanNextWpPostChunkBoundaryResult = {
  boundary: WpPostChunkBoundary;
  nextCursor: WpExtractKeysetCursor;
  itemCount: number;
};

// Computes exactly one chunk's boundary starting from `cursor`. Called once per
// chunk from the migration workflow, with the cursor threaded forward across
// calls, so a chunk can be launched as soon as its own boundary is ready instead
// of waiting for every chunk in the migration to be planned first — and no chunk
// ever re-walks earlier rows to find its own starting point (that walk used to
// run per-chunk, making total extraction work scale with the square of the chunk
// count). See `planChunkBoundaryActivity`.
export async function planNextWpPostChunkBoundary(
  pool: Pool,
  options: FetchWpPostsByTypeOptions,
  cursor: WpExtractKeysetCursor,
  requested: number,
): Promise<PlanNextWpPostChunkBoundaryResult | undefined> {
  const page = await fetchWpPostIdsByKeysetPage(
    pool,
    options,
    cursor,
    requested,
  );
  if (page.ids.length === 0) {
    return undefined;
  }
  return {
    boundary: {
      idMin: Math.min(...page.ids),
      idMax: Math.max(...page.ids),
      startCursor: cursor,
    },
    nextCursor: page.nextCursor ?? cursor,
    itemCount: page.ids.length,
  };
}

export async function fetchWpPostsByIds(
  pool: Pool,
  postIds: readonly number[],
  options: FetchWpPostsByIdsOptions = {},
): Promise<ReadonlyMap<number, WpExtractRow>> {
  if (postIds.length === 0) {
    return new Map();
  }
  const columns = parsePostsColumnSelection(options.columns);
  const chunkSize = options.chunkSize ?? DEFAULT_MYSQL_IN_CLAUSE_BATCH_SIZE;
  const allRows = await queryRowsInPostIdChunks(
    pool,
    postIds,
    chunkSize,
    "id",
    (clause, binds) => ({
      sql: `SELECT ${buildBacktickColumnList(columns)} FROM \`${WP_POSTS}\` WHERE \`${WP_POSTS_PRIMARY_KEY_COLUMN}\` IN (${clause}) ORDER BY \`${WP_POSTS_PRIMARY_KEY_COLUMN}\` ASC`,
      binds,
    }),
  );

  return groupPostsById(allRows);
}

async function fetchWpPostmetaForPostIds(
  pool: Pool,
  postIds: readonly number[],
  options: FetchWpPostmetaForPostIdsOptions = {},
): Promise<ReadonlyMap<number, readonly WpExtractRow[]>> {
  if (postIds.length === 0) {
    return new Map();
  }
  const columns = parsePostmetaColumnSelection(options.columns);
  const metaKeys = parsePostmetaKeySelection(options.metaKeys);
  const chunkSize = options.chunkSize ?? DEFAULT_MYSQL_IN_CLAUSE_BATCH_SIZE;
  const allRows = await queryRowsInPostIdChunks(
    pool,
    postIds,
    chunkSize,
    "pid",
    (clause, binds) => {
      const metaKeyIn =
        metaKeys === undefined ? undefined : buildMysqlInClause("mk", metaKeys);
      const metaKeyFilter =
        metaKeyIn === undefined
          ? ""
          : ` AND \`${WP_POSTMETA_META_KEY_COLUMN}\` IN (${metaKeyIn.clause})`;
      return {
        sql: `SELECT ${buildBacktickColumnList(columns)} FROM \`${WP_POSTMETA}\` WHERE \`${WP_POSTMETA_POST_ID_COLUMN}\` IN (${clause})${metaKeyFilter} ORDER BY \`${WP_POSTMETA_POST_ID_COLUMN}\` ASC, \`meta_id\` ASC`,
        binds:
          metaKeyIn === undefined ? binds : { ...binds, ...metaKeyIn.binds },
      };
    },
  );

  return groupRowsByPostId(allRows);
}

async function fetchWpTaxonomyRowsForPostIds(
  pool: Pool,
  postIds: readonly number[],
  options: FetchWpTaxonomyRowsForPostIdsOptions = {},
): Promise<ReadonlyMap<number, readonly WpExtractRow[]>> {
  if (postIds.length === 0) {
    return new Map();
  }

  const postColumns = parsePostsColumnSelection(
    options.includePostColumns ?? [WP_POSTS_PRIMARY_KEY_COLUMN],
  );
  const taxonomyFields = parseTaxonomyFieldSelection(options.fields);
  const taxonomyNames = parseTaxonomyNameSelection(options.types);
  const taxonomyFilter =
    taxonomyNames !== undefined
      ? buildMysqlInClause("tax", taxonomyNames)
      : undefined;
  const chunkSize = options.chunkSize ?? DEFAULT_MYSQL_IN_CLAUSE_BATCH_SIZE;
  const allRows = await queryRowsInPostIdChunks(
    pool,
    postIds,
    chunkSize,
    "tid",
    (clause, binds) => ({
      sql: buildWpTaxonomyExtractSql(
        postColumns,
        clause,
        taxonomyFields,
        taxonomyFilter?.clause,
      ),
      binds:
        taxonomyFilter !== undefined
          ? { ...binds, ...taxonomyFilter.binds }
          : binds,
    }),
  );

  return groupRowsByPostId(allRows);
}

export async function buildExtractItemsForPosts(
  pool: Pool,
  options: ExtractWpPostTypeBundleOptions,
  posts: readonly WpExtractRow[],
): Promise<readonly WpExtractItem[]> {
  if (posts.length === 0) {
    return [];
  }
  const postColumns = parsePostsColumnSelection(options.columns);
  const includeMetaOnItem = options.postmeta !== undefined;
  const includeTaxonomyOnItem = options.taxonomy !== undefined;
  const itemMetaKeys = includeMetaOnItem
    ? parsePostmetaKeySelection(options.postmeta?.metaKeys)
    : undefined;
  const itemTaxonomyFields = includeTaxonomyOnItem
    ? parseTaxonomyFieldSelection(options.taxonomy?.fields)
    : undefined;
  const postIds = collectPostIds(posts);
  const chunkSize = options.chunkSize;
  const { parsed: parsedPostRefs } = parsePostmetaPostRefConfigs(
    options.postRefs,
  );
  const parsedMetaResolvers = parseMetaResolverConfigs(options.metaResolvers);
  const shouldFetchPostmeta =
    includeMetaOnItem ||
    parsedPostRefs.length > 0 ||
    parsedMetaResolvers.length > 0;
  const shouldFetchTaxonomy = includeTaxonomyOnItem;
  const parentPostmetaKeys = shouldFetchPostmeta
    ? mergeMetaResolverSourceMetaKeysForParentFetch(
        mergePostRefSourceMetaKeysForParentFetch(itemMetaKeys, parsedPostRefs),
        parsedMetaResolvers,
      )
    : undefined;

  const postmetaByPostId = shouldFetchPostmeta
    ? await fetchWpPostmetaForPostIds(pool, postIds, {
        ...options.postmeta,
        metaKeys: parentPostmetaKeys,
        chunkSize: options.postmeta?.chunkSize ?? chunkSize,
      })
    : new Map<number, readonly WpExtractRow[]>();
  const taxonomyByPostId = shouldFetchTaxonomy
    ? await fetchWpTaxonomyRowsForPostIds(pool, postIds, {
        ...options.taxonomy,
        chunkSize: options.taxonomy?.chunkSize ?? chunkSize,
      })
    : new Map<number, readonly WpExtractRow[]>();

  const postRefIds =
    parsedPostRefs.length > 0
      ? collectReferencedPostIds(postmetaByPostId, postIds, parsedPostRefs)
      : [];
  const metaResolverReferencedIds =
    parsedMetaResolvers.length > 0
      ? collectReferencedIdsFromMetaResolvers(
          postmetaByPostId,
          postIds,
          parsedMetaResolvers,
        )
      : [];
  const referencedPostIds = [
    ...new Set([...postRefIds, ...metaResolverReferencedIds]),
  ].sort((a, b) => a - b);
  const referencedTermIds =
    parsedMetaResolvers.length > 0
      ? collectReferencedTermIdsFromMetaResolvers(
          postmetaByPostId,
          postIds,
          parsedMetaResolvers,
        )
      : [];

  let resolvedPostsById: ReadonlyMap<number, WpExtractRow> = new Map();
  let resolvedPostmetaByPostId: ReadonlyMap<number, readonly WpExtractRow[]> =
    new Map();
  let resolvedTaxonomyByPostId: ReadonlyMap<number, readonly WpExtractRow[]> =
    new Map();
  let resolvedTermsById: ReadonlyMap<number, WpExtractRow> = new Map();

  if (
    referencedTermIds.length > 0 &&
    metaResolversIncludeTermReference(parsedMetaResolvers)
  ) {
    const termRows = await fetchWpTermsByIds(pool, referencedTermIds, {
      termFields: unionTermFieldsFromMetaResolvers(parsedMetaResolvers),
      chunkSize,
    });
    resolvedTermsById = indexTermRowsById(termRows);
  }

  if (referencedPostIds.length > 0) {
    const referencedPostColumns = mergePostColumnSelections(
      unionPostColumnsFromPostRefs(parsedPostRefs),
      unionPostColumnsFromMetaResolvers(parsedMetaResolvers),
    );
    const shouldFetchReferencedPostmeta =
      parsedPostRefs.some((ref) => ref.includeMeta) ||
      metaResolversIncludeReferenceMeta(parsedMetaResolvers);
    const unionMetaKeys = shouldFetchReferencedPostmeta
      ? unionMetaKeyAllowlists(
          unionMetaKeysFromPostRefs(parsedPostRefs),
          unionMetaKeysFromMetaResolvers(parsedMetaResolvers),
        )
      : undefined;
    resolvedPostsById = await fetchWpPostsByIds(pool, referencedPostIds, {
      columns: referencedPostColumns,
      chunkSize,
    });
    if (shouldFetchReferencedPostmeta) {
      resolvedPostmetaByPostId = await fetchWpPostmetaForPostIds(
        pool,
        referencedPostIds,
        {
          metaKeys: unionMetaKeys,
          chunkSize,
        },
      );
    }
    if (metaResolversIncludeReferenceTaxonomy(parsedMetaResolvers)) {
      resolvedTaxonomyByPostId = await fetchWpTaxonomyRowsForPostIds(
        pool,
        referencedPostIds,
        {
          fields: unionTaxonomyFieldsFromMetaResolvers(parsedMetaResolvers),
          types: unionTaxonomyNamesFromMetaResolvers(parsedMetaResolvers),
          chunkSize,
        },
      );
    }
  }

  const output = buildWpPostTypeExtractOutput({
    postType: resolveBundlePostTypeField(options),
    limit: options.limit,
    posts,
    postColumns,
    includeMeta: includeMetaOnItem,
    metaKeys: itemMetaKeys,
    includeTaxonomy: includeTaxonomyOnItem,
    taxonomyFields: itemTaxonomyFields,
    postmetaByPostId,
    taxonomyByPostId,
    postRefs: parsedPostRefs.map((ref) => ({
      ...ref,
      postsById: resolvedPostsById,
      postmetaByPostId: resolvedPostmetaByPostId,
    })),
  });

  if (parsedMetaResolvers.length > 0) {
    applyMetaResolversToOutput(
      output,
      postmetaByPostId,
      parsedMetaResolvers,
      resolvedPostsById,
      resolvedPostmetaByPostId,
      resolvedTaxonomyByPostId,
      resolvedTermsById,
    );
  }

  return output.items;
}
