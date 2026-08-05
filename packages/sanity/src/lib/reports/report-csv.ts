import type { PaymentReport } from "./payment-report";
import type { ProductivityReport } from "./productivity-report";
import type { ReportColumn, SectionCells } from "./report-types";

const csvEscape = (value: string): string =>
  /[",\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;

const toCsv = (rows: (string | number | null)[][]): string =>
  rows
    .map((row) =>
      row
        .map((cell) => (cell === null ? "" : csvEscape(String(cell))))
        .join(","),
    )
    .join("\n");

const formatTarget = (target: number | null): string | null =>
  target === null ? null : String(Math.round(target * 10) / 10);

const cellValues = (cells: SectionCells): (string | number | null)[] => [
  formatTarget(cells.target),
  cells.actual,
  cells.percent,
];

export const buildProductivityCsv = (
  report: ProductivityReport,
  columns: ReportColumn[],
  totalColumnTitle: string,
): string => {
  const groups = [...columns.map((column) => column.title), totalColumnTitle];
  const groupHeader = [
    "Rank",
    "Author",
    ...groups.flatMap((title) => [title, "", ""]),
  ];
  const cellHeader = [
    "",
    "",
    ...groups.flatMap(() => ["Target", "Actual", "%"]),
  ];
  const bodyRows = report.rows.map((row) => [
    row.total.percent,
    row.authorName,
    ...row.sections.flatMap(cellValues),
    ...cellValues(row.total),
  ]);
  const totalsRow = [
    report.totals.total.percent,
    "NR Totals",
    ...report.totals.sections.flatMap(cellValues),
    ...cellValues(report.totals.total),
  ];
  return toCsv([groupHeader, cellHeader, ...bodyRows, totalsRow]);
};

export const buildPaymentCsv = (
  report: PaymentReport,
  columns: ReportColumn[],
): string => {
  const header = [
    "Author",
    ...columns.map((column) => column.title),
    "Total Articles",
    "Rate",
    "Amount Owed",
  ];
  const bodyRows = report.rows.map((row) => [
    row.authorName,
    ...row.countsByColumn,
    row.totalArticles,
    row.ratePerArticle,
    row.amountOwed,
  ]);
  const totalsRow = [
    "Totals",
    ...columns.map(() => null),
    report.totals.totalArticles,
    null,
    report.totals.totalOwed,
  ];
  const articleHeader = ["Author", "Article", "Publication Date"];
  const articleRows = report.rows.flatMap((row) =>
    row.articles.map((article) => [
      row.authorName,
      article.title ?? article._id,
      article.publicationDate ?? "",
    ]),
  );
  return toCsv([
    header,
    ...bodyRows,
    totalsRow,
    [],
    articleHeader,
    ...articleRows,
  ]);
};
