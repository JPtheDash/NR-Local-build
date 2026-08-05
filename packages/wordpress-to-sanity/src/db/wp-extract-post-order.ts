import {
  WP_POSTS_EXTRACT_COLUMNS,
  WP_POSTS_PRIMARY_KEY_COLUMN,
  type WpPostsExtractColumn,
} from "#/db/wp-extract-columns";

export type WpExtractPostOrderDirection = "asc" | "desc";

export type WpExtractPostOrder = {
  orderBy: WpPostsExtractColumn;
  order: WpExtractPostOrderDirection;
};

export type WpExtractKeysetCursor = {
  lastPostId: number;
  lastOrderValue: string | null;
};

const WP_POSTS_COLUMN_SET = new Set<string>(WP_POSTS_EXTRACT_COLUMNS);

export function createEmptyExtractKeysetCursor(): WpExtractKeysetCursor {
  return { lastPostId: 0, lastOrderValue: null };
}

export function resolveExtractPostOrder(
  options: Partial<Pick<WpExtractPostOrder, "orderBy" | "order">>,
): WpExtractPostOrder {
  const orderBy = options.orderBy ?? WP_POSTS_PRIMARY_KEY_COLUMN;
  if (!WP_POSTS_COLUMN_SET.has(orderBy)) {
    throw new Error(
      `orderBy must be an allowlisted wp_posts column (got: ${orderBy})`,
    );
  }
  const order = options.order ?? "asc";
  if (order !== "asc" && order !== "desc") {
    throw new Error(`order must be "asc" or "desc" (got: ${order})`);
  }
  return { orderBy, order };
}

function aliasedPostColumn(
  tableAlias: string,
  column: WpPostsExtractColumn,
): string {
  return `${tableAlias}.\`${column}\``;
}

export function buildExtractOrderSqlClause(
  tableAlias: string,
  order: WpExtractPostOrder,
): string {
  const columnRef = aliasedPostColumn(tableAlias, order.orderBy);
  const idRef = aliasedPostColumn(tableAlias, WP_POSTS_PRIMARY_KEY_COLUMN);
  const idDirection = order.order === "asc" ? "ASC" : "DESC";
  const columnDirection = order.order === "asc" ? "ASC" : "DESC";
  return `${columnRef} ${columnDirection}, ${idRef} ${idDirection}`;
}

export function buildExtractKeysetCursorSql(
  tableAlias: string,
  order: WpExtractPostOrder,
  cursor: WpExtractKeysetCursor,
): { sql: string; binds: Record<string, string | number> } {
  if (cursor.lastOrderValue === null && cursor.lastPostId <= 0) {
    return { sql: "", binds: {} };
  }

  const columnRef = aliasedPostColumn(tableAlias, order.orderBy);
  const idRef = aliasedPostColumn(tableAlias, WP_POSTS_PRIMARY_KEY_COLUMN);
  const comparison = order.order === "asc" ? ">" : "<";

  // Ordering by the primary key: a plain ID seek walks the PK index directly.
  if (order.orderBy === WP_POSTS_PRIMARY_KEY_COLUMN) {
    return {
      sql: ` AND ${idRef} ${comparison} :cursorPostId`,
      binds: { cursorPostId: cursor.lastPostId },
    };
  }

  // Secondary ordering: a row-value (tuple) comparison is index-friendly — an
  // index on (orderBy, ID) can seek it, unlike the equivalent OR expansion.
  return {
    sql: ` AND (${columnRef}, ${idRef}) ${comparison} (:cursorOrderValue, :cursorPostId)`,
    binds: {
      cursorOrderValue: cursor.lastOrderValue ?? "",
      cursorPostId: cursor.lastPostId,
    },
  };
}

function orderValueFromExtractRow(
  row: Record<string, unknown>,
  orderBy: WpPostsExtractColumn,
): string {
  const value = row[orderBy];
  if (value === null || value === undefined) {
    return "";
  }
  if (value instanceof Date) {
    return value.toISOString().slice(0, 19).replace("T", " ");
  }
  return String(value);
}

export function computeNextExtractKeysetCursor(
  row: Record<string, unknown>,
  order: WpExtractPostOrder,
): WpExtractKeysetCursor {
  const lastPostId = Number(row.id);
  const lastOrderValue =
    order.orderBy === WP_POSTS_PRIMARY_KEY_COLUMN
      ? String(Number.isFinite(lastPostId) ? lastPostId : 0)
      : orderValueFromExtractRow(row, order.orderBy);
  return {
    lastPostId: Number.isFinite(lastPostId) ? lastPostId : 0,
    lastOrderValue,
  };
}
