import type {
  REPORT_AUTHORS_QUERY_RESULT,
  REPORT_COLUMN_ARTICLES_QUERY_RESULT,
} from "../../../sanity.types";

export const REPORT_ROW_SOURCES = [
  { title: "Staff writers", value: "staff" },
  { title: "Freelance authors", value: "freelance" },
] as const;

export type ReportRowSource = (typeof REPORT_ROW_SOURCES)[number]["value"];

export const REPORT_MODES = [
  { title: "Productivity (targets and rankings)", value: "productivity" },
  { title: "Payment (rates and amounts owed)", value: "payment" },
] as const;

export type ReportMode = (typeof REPORT_MODES)[number]["value"];

export type ReportColumn = Readonly<{
  key: string;
  title: string;
  filter: string;
}>;

export type AuthorReportConfig = Readonly<{
  title: string;
  rowSource: ReportRowSource;
  mode: ReportMode;
  columns: ReportColumn[];
  totalColumnTitle?: string;
}>;

export type ReportAuthor = REPORT_AUTHORS_QUERY_RESULT[number];

export type ReportArticle = REPORT_COLUMN_ARTICLES_QUERY_RESULT[number];

/** Articles matching each report column's filter, keyed by column key. */
export type ArticlesByColumn = Readonly<Record<string, ReportArticle[]>>;

export type SectionCells = Readonly<{
  target: number | null;
  actual: number;
  percent: number | null;
}>;
