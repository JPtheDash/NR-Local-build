import { describe, expect, it } from "vitest";

import { buildPaymentReport } from "./payment-report";
import type { ReportArticle, ReportAuthor, ReportColumn } from "./report-types";

const columns: ReportColumn[] = [
  { key: "all-articles", title: "All Articles", filter: "true" },
];

const article = (
  id: string,
  authorRefs: string[],
  publicationDate = "2026-06-15",
): ReportArticle => ({ _id: id, title: id, publicationDate, authorRefs });

const author = (
  id: string,
  name: string,
  ratePerArticle: number | null = null,
): ReportAuthor => ({ _id: id, name, sectionTargets: null, ratePerArticle });

describe("buildPaymentReport", () => {
  it("computes the amount owed from distinct credited pieces", () => {
    const report = buildPaymentReport({
      authors: [author("f1", "Frank", 250)],
      columns,
      articlesByColumn: {
        "all-articles": [
          article("p1", ["f1"]),
          article("p2", ["f1"]),
          article("p3", ["other"]),
        ],
      },
    });
    expect(report.rows).toHaveLength(1);
    expect(report.rows[0].totalArticles).toBe(2);
    expect(report.rows[0].amountOwed).toBe(500);
  });

  it("counts an article once when it matches multiple columns", () => {
    const overlapping: ReportColumn[] = [
      ...columns,
      { key: "web", title: "Web", filter: "!defined(magazineIssue)" },
    ];
    const shared = article("p1", ["f1"]);
    const report = buildPaymentReport({
      authors: [author("f1", "Frank", 100)],
      columns: overlapping,
      articlesByColumn: { "all-articles": [shared], web: [shared] },
    });
    expect(report.rows[0].countsByColumn).toEqual([1, 1]);
    expect(report.rows[0].totalArticles).toBe(1);
    expect(report.rows[0].amountOwed).toBe(100);
  });

  it("omits freelancers with no pieces in range", () => {
    const report = buildPaymentReport({
      authors: [author("f1", "Frank", 250), author("f2", "Grace", 300)],
      columns,
      articlesByColumn: { "all-articles": [article("p1", ["f1"])] },
    });
    expect(report.rows.map((row) => row.authorName)).toEqual(["Frank"]);
  });

  it("flags a missing rate and excludes it from the owed total", () => {
    const report = buildPaymentReport({
      authors: [author("f1", "Frank", 250), author("f2", "Grace")],
      columns,
      articlesByColumn: {
        "all-articles": [article("p1", ["f1"]), article("p2", ["f2"])],
      },
    });
    const grace = report.rows.find((row) => row.authorName === "Grace");
    expect(grace?.amountOwed).toBeNull();
    expect(report.totals.totalOwed).toBe(250);
    expect(report.totals.totalArticles).toBe(2);
    expect(report.totals.hasMissingRates).toBe(true);
  });

  it("pays each freelance co-author their full rate", () => {
    const report = buildPaymentReport({
      authors: [author("f1", "Frank", 100), author("f2", "Grace", 200)],
      columns,
      articlesByColumn: { "all-articles": [article("p1", ["f1", "f2"])] },
    });
    expect(report.totals.totalOwed).toBe(300);
  });

  it("sorts rows by amount owed descending, missing rates last", () => {
    const report = buildPaymentReport({
      authors: [
        author("f1", "Frank", 100),
        author("f2", "Grace", 500),
        author("f3", "Heidi"),
      ],
      columns,
      articlesByColumn: {
        "all-articles": [
          article("p1", ["f1"]),
          article("p2", ["f2"]),
          article("p3", ["f3"]),
        ],
      },
    });
    expect(report.rows.map((row) => row.authorName)).toEqual([
      "Grace",
      "Frank",
      "Heidi",
    ]);
  });

  it("lists each author's pieces sorted by publication date", () => {
    const report = buildPaymentReport({
      authors: [author("f1", "Frank", 100)],
      columns,
      articlesByColumn: {
        "all-articles": [
          article("p2", ["f1"], "2026-04-20T12:00:00Z"),
          article("p1", ["f1"], "2026-04-05T12:00:00Z"),
        ],
      },
    });
    expect(report.rows[0].articles.map((item) => item._id)).toEqual([
      "p1",
      "p2",
    ]);
  });
});
