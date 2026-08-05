import type {
  ArticlesByColumn,
  ReportArticle,
  ReportAuthor,
  ReportColumn,
} from "./report-types";

export type PaymentRow = Readonly<{
  authorId: string;
  authorName: string;
  countsByColumn: number[];
  /** Distinct pieces across all columns, so overlapping filters never double-pay. */
  totalArticles: number;
  ratePerArticle: number | null;
  amountOwed: number | null;
  articles: ReportArticle[];
}>;

export type PaymentReport = Readonly<{
  rows: PaymentRow[];
  totals: Readonly<{
    totalArticles: number;
    totalOwed: number;
    hasMissingRates: boolean;
  }>;
}>;

type BuildPaymentReportInput = Readonly<{
  authors: ReportAuthor[];
  columns: ReportColumn[];
  articlesByColumn: ArticlesByColumn;
}>;

const distinctAuthorArticles = (
  authorId: string,
  columns: ReportColumn[],
  articlesByColumn: ArticlesByColumn,
): ReportArticle[] => {
  const byId = new Map<string, ReportArticle>();
  for (const column of columns) {
    const columnArticles = articlesByColumn[column.key] ?? [];
    for (const article of columnArticles) {
      if ((article.authorRefs ?? []).includes(authorId)) {
        byId.set(article._id, article);
      }
    }
  }
  return byId
    .values()
    .toArray()
    .toSorted((a, b) =>
      (a.publicationDate ?? "").localeCompare(b.publicationDate ?? ""),
    );
};

const compareRows = (a: PaymentRow, b: PaymentRow): number => {
  const aOwed = a.amountOwed ?? -Infinity;
  const bOwed = b.amountOwed ?? -Infinity;
  if (aOwed !== bOwed) {
    return bOwed - aOwed;
  }
  return a.authorName.localeCompare(b.authorName);
};

/**
 * Builds the payment table: one row per author with at least one credited
 * piece in range. Authors without a rate get a null amount owed and are
 * excluded from the owed total so a missing rate can never silently
 * understate the payout.
 */
export const buildPaymentReport = ({
  authors,
  columns,
  articlesByColumn,
}: BuildPaymentReportInput): PaymentReport => {
  const rows = authors
    .map((author) => {
      const authorId = author._id ?? "";
      const articles = distinctAuthorArticles(
        authorId,
        columns,
        articlesByColumn,
      );
      const ratePerArticle = author.ratePerArticle ?? null;
      return {
        authorId,
        authorName: author.name ?? "",
        countsByColumn: columns.map(
          (column) =>
            (articlesByColumn[column.key] ?? []).filter((article) =>
              (article.authorRefs ?? []).includes(authorId),
            ).length,
        ),
        totalArticles: articles.length,
        ratePerArticle,
        amountOwed:
          ratePerArticle === null ? null : articles.length * ratePerArticle,
        articles,
      };
    })
    .filter((row) => row.totalArticles > 0)
    .toSorted(compareRows);

  return {
    rows,
    totals: {
      totalArticles: rows.reduce((sum, row) => sum + row.totalArticles, 0),
      totalOwed: rows.reduce((sum, row) => sum + (row.amountOwed ?? 0), 0),
      hasMissingRates: rows.some((row) => row.amountOwed === null),
    },
  };
};
