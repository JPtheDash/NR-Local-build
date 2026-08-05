import type {
  ArticlesByColumn,
  ReportAuthor,
  ReportColumn,
  SectionCells,
} from "./report-types";

export type ProductivityRow = Readonly<{
  authorId: string;
  authorName: string;
  sections: SectionCells[];
  total: SectionCells;
}>;

export type ProductivityReport = Readonly<{
  rows: ProductivityRow[];
  totals: Readonly<{
    sections: SectionCells[];
    total: SectionCells;
  }>;
}>;

type BuildProductivityReportInput = Readonly<{
  authors: ReportAuthor[];
  columns: ReportColumn[];
  articlesByColumn: ArticlesByColumn;
  /** Scales each author's monthly targets to the selected range. */
  targetMultiplier: number;
}>;

const percentOf = (actual: number, target: number | null): number | null =>
  target !== null && target > 0 ? Math.round((actual / target) * 100) : null;

const sumTargets = (cells: SectionCells[]): number | null => {
  const defined = cells
    .map((cell) => cell.target)
    .filter((target): target is number => target !== null);
  if (defined.length === 0) {
    return null;
  }
  return defined.reduce((sum, target) => sum + target, 0);
};

const buildCells = (target: number | null, actual: number): SectionCells => ({
  target,
  actual,
  percent: percentOf(actual, target),
});

const authorCountsByColumn = (
  authorId: string,
  columns: ReportColumn[],
  articlesByColumn: ArticlesByColumn,
): number[] =>
  columns.map(
    (column) =>
      (articlesByColumn[column.key] ?? []).filter((article) =>
        (article.authorRefs ?? []).includes(authorId),
      ).length,
  );

const authorTargetForColumn = (
  author: ReportAuthor,
  columnKey: string,
  multiplier: number,
): number | null => {
  const target = author.sectionTargets?.find(
    (sectionTarget) => sectionTarget.columnKey === columnKey,
  );
  return target?.monthlyTarget == null
    ? null
    : target.monthlyTarget * multiplier;
};

const compareRows = (a: ProductivityRow, b: ProductivityRow): number => {
  const aPercent = a.total.percent ?? -Infinity;
  const bPercent = b.total.percent ?? -Infinity;
  if (aPercent !== bPercent) {
    return bPercent - aPercent;
  }
  if (a.total.actual !== b.total.actual) {
    return b.total.actual - a.total.actual;
  }
  return a.authorName.localeCompare(b.authorName);
};

/**
 * Builds the productivity table: one ranked row per author with
 * target/actual/% cells per section column, a computed total group, and an
 * all-authors totals row whose percentages are recomputed from the summed
 * values rather than averaged.
 */
export const buildProductivityReport = ({
  authors,
  columns,
  articlesByColumn,
  targetMultiplier,
}: BuildProductivityReportInput): ProductivityReport => {
  const authorRows = authors.map((author) => {
    const authorId = author._id ?? "";
    const actuals = authorCountsByColumn(authorId, columns, articlesByColumn);
    const sections = columns.map((column, index) =>
      buildCells(
        authorTargetForColumn(author, column.key, targetMultiplier),
        actuals[index],
      ),
    );
    const totalActual = actuals.reduce((sum, actual) => sum + actual, 0);
    return {
      authorId,
      authorName: author.name ?? "",
      sections,
      total: buildCells(sumTargets(sections), totalActual),
    };
  });

  const rows = authorRows.toSorted(compareRows);

  const totalsSections = columns.map((_, columnIndex) => {
    const columnCells = rows.map((row) => row.sections[columnIndex]);
    const actual = columnCells.reduce((sum, cell) => sum + cell.actual, 0);
    return buildCells(sumTargets(columnCells), actual);
  });
  const totalActual = rows.reduce((sum, row) => sum + row.total.actual, 0);

  return {
    rows,
    totals: {
      sections: totalsSections,
      total: buildCells(sumTargets(totalsSections), totalActual),
    },
  };
};
