import { DownloadIcon } from "@sanity/icons/Download";
import {
  Badge,
  Box,
  Button,
  Card,
  Flex,
  Select,
  Spinner,
  Stack,
  Text,
  useToast,
} from "@sanity/ui";
import { useCallback, useMemo, useState, type CSSProperties } from "react";
import { useClient, useCurrentUser } from "sanity";
import type { UserViewComponent } from "sanity/structure";

import {
  buildPaymentReport,
  type PaymentReport,
} from "../lib/reports/payment-report";
import {
  buildProductivityReport,
  type ProductivityReport,
} from "../lib/reports/productivity-report";
import {
  buildPaymentCsv,
  buildProductivityCsv,
} from "../lib/reports/report-csv";
import {
  firstDayOfMonth,
  inclusiveRangeToQueryBounds,
  lastDayOfMonth,
  targetMultiplier,
} from "../lib/reports/report-dates";
import { fetchReportData } from "../lib/reports/report-queries";
import type {
  AuthorReportConfig,
  ReportColumn,
  ReportMode,
  ReportRowSource,
  SectionCells,
} from "../lib/reports/report-types";
import { SANITY_API_VERSION } from "../lib/sanity-api-version";
import { STUDIO_ROLES, userHasStudioRole } from "../lib/studio-roles";

const DEFAULT_TOTAL_COLUMN_TITLE = "Total Web Pieces";

const YEARS_BACK = 10;

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const tableStyle: CSSProperties = {
  borderCollapse: "collapse",
  width: "100%",
  fontSize: 13,
};
const cellStyle: CSSProperties = {
  border: "1px solid var(--card-border-color)",
  padding: "6px 10px",
  textAlign: "right",
  whiteSpace: "nowrap",
};
const labelCellStyle: CSSProperties = { ...cellStyle, textAlign: "left" };
const groupHeaderStyle: CSSProperties = {
  ...cellStyle,
  textAlign: "center",
  fontWeight: 600,
};
const totalsRowStyle: CSSProperties = { fontWeight: 600 };

const percentToneStyle = (percent: number | null): CSSProperties => {
  if (percent === null) {
    return {};
  }
  if (percent >= 100) {
    return { backgroundColor: "#dcfce7", color: "#166534" };
  }
  if (percent >= 80) {
    return { backgroundColor: "#fef9c3", color: "#854d0e" };
  }
  if (percent >= 50) {
    return { backgroundColor: "#ffedd5", color: "#9a3412" };
  }
  return { backgroundColor: "#fee2e2", color: "#991b1b" };
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const formatTarget = (target: number | null): string =>
  target === null ? "—" : String(Math.round(target * 10) / 10);

const formatPercent = (percent: number | null): string =>
  percent === null ? "—" : `${percent}%`;

const formatMoney = (amount: number | null): string =>
  amount === null ? "—" : currencyFormatter.format(amount);

const toReportConfig = (displayed: unknown): AuthorReportConfig | null => {
  if (!displayed || typeof displayed !== "object") {
    return null;
  }
  const doc = displayed as {
    title?: string;
    rowSource?: ReportRowSource;
    mode?: ReportMode;
    totalColumnTitle?: string;
    columns?: { key?: string; title?: string; filter?: string }[];
  };
  const columns = (doc.columns ?? []).filter((column): column is ReportColumn =>
    Boolean(column.key && column.title && column.filter),
  );
  if (!doc.rowSource || !doc.mode || columns.length === 0) {
    return null;
  }
  return {
    title: doc.title ?? "Author Report",
    rowSource: doc.rowSource,
    mode: doc.mode,
    columns,
    totalColumnTitle: doc.totalColumnTitle,
  };
};

const downloadCsv = (fileName: string, csv: string) => {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};

type ReportResult =
  | { mode: "productivity"; report: ProductivityReport }
  | { mode: "payment"; report: PaymentReport };

const SectionCellsCells = ({ cells }: Readonly<{ cells: SectionCells }>) => (
  <>
    <td style={cellStyle}>{formatTarget(cells.target)}</td>
    <td style={cellStyle}>{cells.actual}</td>
    <td style={{ ...cellStyle, ...percentToneStyle(cells.percent) }}>
      {formatPercent(cells.percent)}
    </td>
  </>
);

const ProductivityTable = ({
  report,
  columns,
  totalColumnTitle,
}: Readonly<{
  report: ProductivityReport;
  columns: ReportColumn[];
  totalColumnTitle: string;
}>) => (
  <table style={tableStyle}>
    <thead>
      <tr>
        <th style={groupHeaderStyle} rowSpan={2}>
          Rank
        </th>
        <th style={groupHeaderStyle} rowSpan={2}>
          Author
        </th>
        {[...columns.map((column) => column.title), totalColumnTitle].map(
          (title) => (
            <th key={title} style={groupHeaderStyle} colSpan={3}>
              {title}
            </th>
          ),
        )}
      </tr>
      <tr>
        {[...columns, { key: "__total__" }].flatMap((column) =>
          ["Target", "Actual", "%"].map((label) => (
            <th key={`${column.key}-${label}`} style={groupHeaderStyle}>
              {label}
            </th>
          )),
        )}
      </tr>
    </thead>
    <tbody>
      {report.rows.map((row) => (
        <tr key={row.authorId}>
          <td style={{ ...cellStyle, ...percentToneStyle(row.total.percent) }}>
            {formatPercent(row.total.percent)}
          </td>
          <td style={labelCellStyle}>{row.authorName}</td>
          {row.sections.map((cells, index) => (
            <SectionCellsCells key={columns[index].key} cells={cells} />
          ))}
          <SectionCellsCells cells={row.total} />
        </tr>
      ))}
      <tr style={totalsRowStyle}>
        <td
          style={{
            ...cellStyle,
            ...percentToneStyle(report.totals.total.percent),
          }}
        >
          {formatPercent(report.totals.total.percent)}
        </td>
        <td style={labelCellStyle}>NR Totals</td>
        {report.totals.sections.map((cells, index) => (
          <SectionCellsCells key={columns[index].key} cells={cells} />
        ))}
        <SectionCellsCells cells={report.totals.total} />
      </tr>
    </tbody>
  </table>
);

const PaymentTable = ({
  report,
  columns,
}: Readonly<{ report: PaymentReport; columns: ReportColumn[] }>) => (
  <table style={tableStyle}>
    <thead>
      <tr>
        <th style={{ ...groupHeaderStyle, textAlign: "left" }}>Author</th>
        {columns.map((column) => (
          <th key={column.key} style={groupHeaderStyle}>
            {column.title}
          </th>
        ))}
        <th style={groupHeaderStyle}>Total Articles</th>
        <th style={groupHeaderStyle}>Rate</th>
        <th style={groupHeaderStyle}>Amount Owed</th>
      </tr>
    </thead>
    <tbody>
      {report.rows.map((row) => (
        <tr key={row.authorId}>
          <td style={labelCellStyle}>
            <details>
              <summary style={{ cursor: "pointer" }}>{row.authorName}</summary>
              <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                {row.articles.map((article) => (
                  <li key={article._id}>
                    {article.title ?? article._id}
                    {article.publicationDate
                      ? ` — ${article.publicationDate.slice(0, 10)}`
                      : ""}
                  </li>
                ))}
              </ul>
            </details>
          </td>
          {row.countsByColumn.map((count, index) => (
            <td key={columns[index].key} style={cellStyle}>
              {count}
            </td>
          ))}
          <td style={cellStyle}>{row.totalArticles}</td>
          <td style={cellStyle}>{formatMoney(row.ratePerArticle)}</td>
          <td style={cellStyle}>{formatMoney(row.amountOwed)}</td>
        </tr>
      ))}
      <tr style={totalsRowStyle}>
        <td style={labelCellStyle}>Totals</td>
        {columns.map((column) => (
          <td key={column.key} style={cellStyle} />
        ))}
        <td style={cellStyle}>{report.totals.totalArticles}</td>
        <td style={cellStyle} />
        <td style={cellStyle}>{formatMoney(report.totals.totalOwed)}</td>
      </tr>
    </tbody>
  </table>
);

export const AuthorReportView: UserViewComponent = ({ document }) => {
  const currentUser = useCurrentUser();
  const client = useClient({ apiVersion: SANITY_API_VERSION });
  const toast = useToast();

  const now = useMemo(() => new Date(), []);
  const [month, setMonth] = useState(() => now.getMonth() + 1);
  const [year, setYear] = useState(() => now.getFullYear());
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReportResult | null>(null);

  const yearOptions = useMemo(
    () =>
      Array.from(
        { length: YEARS_BACK + 1 },
        (_, index) => now.getFullYear() - index,
      ),
    [now],
  );

  const config = useMemo(
    () => toReportConfig(document.displayed),
    [document.displayed],
  );

  const startDate = firstDayOfMonth(year, month);
  const endDate = lastDayOfMonth(year, month);

  const runReport = useCallback(async () => {
    if (!config) {
      return;
    }
    setLoading(true);
    try {
      const range = inclusiveRangeToQueryBounds(startDate, endDate);
      const data = await fetchReportData(client, config, range);
      setResult(
        config.mode === "productivity"
          ? {
              mode: "productivity",
              report: buildProductivityReport({
                authors: data.authors,
                columns: config.columns,
                articlesByColumn: data.articlesByColumn,
                targetMultiplier: targetMultiplier(startDate, endDate),
              }),
            }
          : {
              mode: "payment",
              report: buildPaymentReport({
                authors: data.authors,
                columns: config.columns,
                articlesByColumn: data.articlesByColumn,
              }),
            },
      );
    } catch (error) {
      toast.push({
        status: "error",
        title: "Report failed",
        description: error instanceof Error ? error.message : String(error),
      });
    } finally {
      setLoading(false);
    }
  }, [client, config, endDate, startDate, toast]);

  const exportCsv = useCallback(() => {
    if (!config || !result) {
      return;
    }
    const csv =
      result.mode === "productivity"
        ? buildProductivityCsv(
            result.report,
            config.columns,
            config.totalColumnTitle ?? DEFAULT_TOTAL_COLUMN_TITLE,
          )
        : buildPaymentCsv(result.report, config.columns);
    const slug = config.title.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-");
    downloadCsv(`${slug}-${startDate}-to-${endDate}.csv`, csv);
  }, [config, endDate, result, startDate]);

  if (!userHasStudioRole(currentUser, STUDIO_ROLES.businessLeader)) {
    return (
      <Card padding={4}>
        <Text muted>
          Author reports are only available to business leaders.
        </Text>
      </Card>
    );
  }

  if (!config) {
    return (
      <Card padding={4}>
        <Text muted>
          Configure the report first: set the rows, mode, and at least one
          complete column (title, key, and filter), then publish.
        </Text>
      </Card>
    );
  }

  return (
    <Card padding={4}>
      <Stack space={4}>
        <Flex align="flex-end" gap={3} wrap="wrap">
          <Stack space={2}>
            <Text size={1} weight="medium">
              Month
            </Text>
            <Select
              value={String(month)}
              onChange={(event) => setMonth(Number(event.currentTarget.value))}
            >
              {MONTH_NAMES.map((name, index) => (
                <option key={name} value={index + 1}>
                  {name}
                </option>
              ))}
            </Select>
          </Stack>
          <Stack space={2}>
            <Text size={1} weight="medium">
              Year
            </Text>
            <Select
              value={String(year)}
              onChange={(event) => setYear(Number(event.currentTarget.value))}
            >
              {yearOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </Stack>
          <Button
            text="Run Report"
            tone="primary"
            disabled={loading}
            onClick={runReport}
          />
          {result ? (
            <Button
              text="Export CSV"
              icon={DownloadIcon}
              mode="ghost"
              onClick={exportCsv}
            />
          ) : null}
          {loading ? <Spinner muted /> : null}
        </Flex>
        {result?.mode === "payment" && result.report.totals.hasMissingRates ? (
          <Badge tone="caution">
            Some authors have no rate set; they are excluded from the owed
            total.
          </Badge>
        ) : null}
        {result?.mode === "productivity" ? (
          <Text size={1} muted>
            Co-authored pieces are credited once per author, so NR Totals may
            exceed the count of distinct published pieces.
          </Text>
        ) : null}
        {result ? (
          <Box overflow="auto">
            {result.mode === "productivity" ? (
              <ProductivityTable
                report={result.report}
                columns={config.columns}
                totalColumnTitle={
                  config.totalColumnTitle ?? DEFAULT_TOTAL_COLUMN_TITLE
                }
              />
            ) : (
              <PaymentTable report={result.report} columns={config.columns} />
            )}
          </Box>
        ) : (
          <Text muted size={1}>
            Pick a month and run the report.
          </Text>
        )}
      </Stack>
    </Card>
  );
};
