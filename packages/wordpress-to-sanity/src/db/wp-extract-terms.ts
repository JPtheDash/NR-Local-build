import type { Pool, RowDataPacket } from "mysql2/promise";

import { buildMysqlInClause } from "#/db/mysql-in-placeholders";
import {
  chunkReadonlyArray,
  DEFAULT_MYSQL_IN_CLAUSE_BATCH_SIZE,
} from "#/db/readonly-array-chunks";
import { parseTaxonomyFieldSelection } from "#/db/wp-extract-column-allowlist";
import type { ExtractWpPostTypeBundleOptions } from "#/db/wp-extract-posts";
import {
  buildWpTermTaxonomyExtractOutput,
  type WpExtractItem,
} from "#/db/wp-extract-output";
import {
  WP_TERMS_PRIMARY_KEY_COLUMN,
  WP_TAXONOMY_EXTRACT_FIELDS,
  type WpTaxonomyExtractField,
} from "#/db/wp-extract-columns";
import { WP_TERM_TAXONOMY, WP_TERMS } from "#/db/wp-tables";

export type WpExtractRow = Readonly<RowDataPacket>;

export type WpTermExtractOrderDirection = "asc" | "desc";

export type WpTermExtractKeysetCursor = {
  lastTermId: number;
};

export type FetchWpTermsByTaxonomyOptions = {
  taxonomy: string;
  termFields?: readonly WpTaxonomyExtractField[];
  limit?: number;
  order?: WpTermExtractOrderDirection;
};

export type FetchWpTermIdsByKeysetPageResult = {
  ids: readonly number[];
  nextCursor: WpTermExtractKeysetCursor | null;
};

export type WpTermIdRange = { idMin: number; idMax: number };

export type WpTermChunkBoundary = WpTermIdRange & {
  startCursor: WpTermExtractKeysetCursor;
};

export type ExtractWpTermTaxonomyOptions = FetchWpTermsByTaxonomyOptions & {
  termFields: readonly WpTaxonomyExtractField[];
  chunkSize?: number;
};

const WP_TERM_FIELD_TABLE_ALIAS: Record<WpTaxonomyExtractField, "t" | "tt"> = {
  term_id: "t",
  name: "t",
  slug: "t",
  taxonomy: "tt",
  term_taxonomy_id: "tt",
  parent: "tt",
  count: "tt",
  description: "tt",
};

function sqlTermExtractSelectList(
  fields: readonly WpTaxonomyExtractField[] = WP_TAXONOMY_EXTRACT_FIELDS,
): string {
  return fields
    .map((field) => {
      const tableAlias = WP_TERM_FIELD_TABLE_ALIAS[field];
      return `${tableAlias}.\`${field}\` AS \`${field}\``;
    })
    .join(",\n        ");
}

/** Index term rows by `term_id` for ID-keyed lookup (e.g. resolving serialized term references). */
export function indexTermRowsById(
  termRows: readonly WpExtractRow[],
): ReadonlyMap<number, WpExtractRow> {
  const byId = new Map<number, WpExtractRow>();
  for (const row of termRows) {
    const id = parseNumericId(row[WP_TERMS_PRIMARY_KEY_COLUMN]);
    if (id !== undefined && !byId.has(id)) {
      byId.set(id, row);
    }
  }
  return byId;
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

function resolveTermOrder(
  options: FetchWpTermsByTaxonomyOptions,
): WpTermExtractOrderDirection {
  const order = options.order ?? "asc";
  if (order !== "asc" && order !== "desc") {
    throw new Error(`order must be "asc" or "desc" (got: ${order})`);
  }
  return order;
}

export function createEmptyTermExtractKeysetCursor(): WpTermExtractKeysetCursor {
  return { lastTermId: 0 };
}

function buildWpTermsBaseFilter(options: FetchWpTermsByTaxonomyOptions): {
  binds: Record<string, string | number>;
  taxonomy: string;
} {
  assertPositiveIntegerLimit("limit", options.limit);
  const taxonomy = options.taxonomy.trim();
  if (taxonomy.length === 0) {
    throw new Error("taxonomy is required for WordPress term fetch");
  }
  return {
    taxonomy,
    binds: { taxonomy },
  };
}

function buildWpTermsExtractSql(
  termFields: readonly WpTaxonomyExtractField[],
  termIdsInClause: string,
): string {
  return `
      SELECT
        ${sqlTermExtractSelectList(termFields)}
      FROM \`${WP_TERMS}\` t
      INNER JOIN \`${WP_TERM_TAXONOMY}\` tt ON t.\`${WP_TERMS_PRIMARY_KEY_COLUMN}\` = tt.\`${WP_TERMS_PRIMARY_KEY_COLUMN}\`
      WHERE t.\`${WP_TERMS_PRIMARY_KEY_COLUMN}\` IN (${termIdsInClause})
      ORDER BY t.\`${WP_TERMS_PRIMARY_KEY_COLUMN}\` ASC
    `;
}

export async function countWpTermsByTaxonomy(
  pool: Pool,
  options: FetchWpTermsByTaxonomyOptions,
): Promise<number> {
  const filter = buildWpTermsBaseFilter(options);
  const sql = `
    SELECT COUNT(*) AS total
    FROM \`${WP_TERMS}\` t
    INNER JOIN \`${WP_TERM_TAXONOMY}\` tt ON t.\`${WP_TERMS_PRIMARY_KEY_COLUMN}\` = tt.\`${WP_TERMS_PRIMARY_KEY_COLUMN}\`
    WHERE tt.\`taxonomy\` = :taxonomy
  `;
  const [rows] = await pool.query<RowDataPacket[]>(sql, filter.binds);
  return (
    parseNumericId(
      (rows[0] as { total: number | string | bigint } | undefined)?.total,
    ) ?? 0
  );
}

export async function fetchWpTermIdsByKeysetPage(
  pool: Pool,
  options: FetchWpTermsByTaxonomyOptions,
  cursor: WpTermExtractKeysetCursor,
  pageSize: number,
): Promise<FetchWpTermIdsByKeysetPageResult> {
  const order = resolveTermOrder(options);
  const filter = buildWpTermsBaseFilter(options);
  const termIdRef = `t.\`${WP_TERMS_PRIMARY_KEY_COLUMN}\``;
  const cursorSql =
    cursor.lastTermId <= 0
      ? ""
      : order === "asc"
        ? ` AND ${termIdRef} > :cursorTermId`
        : ` AND ${termIdRef} < :cursorTermId`;
  const orderDirection = order === "asc" ? "ASC" : "DESC";
  const binds: Record<string, string | number> = {
    ...filter.binds,
    chunkLimit: pageSize,
    ...(cursor.lastTermId > 0 ? { cursorTermId: cursor.lastTermId } : {}),
  };
  const sql = `
    SELECT ${termIdRef} AS id
    FROM \`${WP_TERMS}\` t
    INNER JOIN \`${WP_TERM_TAXONOMY}\` tt ON t.\`${WP_TERMS_PRIMARY_KEY_COLUMN}\` = tt.\`${WP_TERMS_PRIMARY_KEY_COLUMN}\`
    WHERE tt.\`taxonomy\` = :taxonomy${cursorSql}
    ORDER BY ${termIdRef} ${orderDirection}
    LIMIT :chunkLimit
  `;
  const [rows] = await pool.query<RowDataPacket[]>(sql, binds);
  const typedRows = rows as { id: number | string | bigint }[];
  const ids = typedRows.map((row) => parseNumericId(row.id) ?? 0);
  const lastId = ids.at(-1);
  const nextCursor =
    lastId !== undefined && lastId > 0 ? { lastTermId: lastId } : null;
  return { ids, nextCursor };
}

export type PlanNextWpTermChunkBoundaryResult = {
  boundary: WpTermChunkBoundary;
  nextCursor: WpTermExtractKeysetCursor;
  itemCount: number;
};

// Computes exactly one chunk's boundary starting from `cursor`. See
// `planNextWpPostChunkBoundary` in wp-extract-posts.ts for why this is a
// single-page step called once per chunk from the workflow rather than a
// per-chunk walk from the start of the result set.
export async function planNextWpTermChunkBoundary(
  pool: Pool,
  options: FetchWpTermsByTaxonomyOptions,
  cursor: WpTermExtractKeysetCursor,
  requested: number,
): Promise<PlanNextWpTermChunkBoundaryResult | undefined> {
  const page = await fetchWpTermIdsByKeysetPage(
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

export async function fetchWpTermsByIds(
  pool: Pool,
  termIds: readonly number[],
  options: {
    termFields?: readonly WpTaxonomyExtractField[];
    chunkSize?: number;
  } = {},
): Promise<readonly WpExtractRow[]> {
  if (termIds.length === 0) {
    return [];
  }
  const requested = parseTaxonomyFieldSelection(options.termFields);
  // Always select `term_id` so rows can be keyed/ordered by it; callers project
  // their own fields downstream, so it never leaks into output unless requested.
  const termFields = requested.includes(WP_TERMS_PRIMARY_KEY_COLUMN)
    ? requested
    : [WP_TERMS_PRIMARY_KEY_COLUMN, ...requested];
  const chunkSize = options.chunkSize ?? DEFAULT_MYSQL_IN_CLAUSE_BATCH_SIZE;
  const allRows: WpExtractRow[] = [];
  for (const chunk of chunkReadonlyArray(termIds, chunkSize)) {
    const { clause, binds } = buildMysqlInClause("tid", chunk);
    const sql = buildWpTermsExtractSql(termFields, clause);
    const [rows] = await pool.query<RowDataPacket[]>(sql, binds);
    allRows.push(...(rows as WpExtractRow[]));
  }
  return allRows;
}

export async function buildExtractItemsForTerms(
  pool: Pool,
  options: ExtractWpTermTaxonomyOptions,
  termIds: readonly number[],
): Promise<readonly WpExtractItem[]> {
  if (termIds.length === 0) {
    return [];
  }
  const termFields = parseTaxonomyFieldSelection(options.termFields);
  const termRows = await fetchWpTermsByIds(pool, termIds, {
    termFields,
    chunkSize: options.chunkSize,
  });
  const idOrder = new Map(termIds.map((id, index) => [id, index]));
  const sortedRows = [...termRows].sort((left, right) => {
    const leftId = parseNumericId(left[WP_TERMS_PRIMARY_KEY_COLUMN]) ?? 0;
    const rightId = parseNumericId(right[WP_TERMS_PRIMARY_KEY_COLUMN]) ?? 0;
    return (idOrder.get(leftId) ?? 0) - (idOrder.get(rightId) ?? 0);
  });
  return buildWpTermTaxonomyExtractOutput({
    taxonomy: options.taxonomy,
    limit: options.limit,
    termRows: sortedRows,
    termFields,
  }).items;
}

/** The migration name is the human-readable label for extract progress output. */
export function extractLabelFromOptions(
  _options: ExtractWpPostTypeBundleOptions | ExtractWpTermTaxonomyOptions,
  target: string,
): string {
  return target;
}
