import { describe, expect, it } from "vitest";

import { buildProductivityReport } from "./productivity-report";
import type { ReportArticle, ReportAuthor, ReportColumn } from "./report-types";

const columns: ReportColumn[] = [
  { key: "nro-articles", title: "NRO Articles", filter: "!defined(section)" },
  {
    key: "corner-posts",
    title: "Corner Posts",
    filter: 'section->slug.current == "the-corner"',
  },
];

const article = (id: string, authorRefs: string[]): ReportArticle => ({
  _id: id,
  title: id,
  publicationDate: "2026-06-15",
  authorRefs,
});

const author = (
  id: string,
  name: string,
  sectionTargets: { columnKey: string; monthlyTarget: number }[] | null = null,
): ReportAuthor => ({ _id: id, name, sectionTargets, ratePerArticle: null });

describe("buildProductivityReport", () => {
  it("counts credited pieces per author per column", () => {
    const report = buildProductivityReport({
      authors: [author("a1", "Alice")],
      columns,
      articlesByColumn: {
        "nro-articles": [article("n1", ["a1"]), article("n2", ["other"])],
        "corner-posts": [article("c1", ["a1"])],
      },
      targetMultiplier: 1,
    });
    expect(report.rows[0].sections[0].actual).toBe(1);
    expect(report.rows[0].sections[1].actual).toBe(1);
    expect(report.rows[0].total.actual).toBe(2);
  });

  it("applies the target multiplier and computes percentages", () => {
    const report = buildProductivityReport({
      authors: [
        author("a1", "Alice", [
          { columnKey: "nro-articles", monthlyTarget: 4 },
        ]),
      ],
      columns,
      articlesByColumn: {
        "nro-articles": [article("n1", ["a1"]), article("n2", ["a1"])],
        "corner-posts": [],
      },
      targetMultiplier: 3,
    });
    const [nro, corner] = report.rows[0].sections;
    expect(nro.target).toBe(12);
    expect(nro.percent).toBe(17);
    expect(corner.target).toBeNull();
    expect(corner.percent).toBeNull();
  });

  it("sums only defined targets into the total group", () => {
    const report = buildProductivityReport({
      authors: [
        author("a1", "Alice", [
          { columnKey: "corner-posts", monthlyTarget: 10 },
        ]),
      ],
      columns,
      articlesByColumn: {
        "nro-articles": [article("n1", ["a1"])],
        "corner-posts": [article("c1", ["a1"])],
      },
      targetMultiplier: 1,
    });
    expect(report.rows[0].total.target).toBe(10);
    expect(report.rows[0].total.actual).toBe(2);
    expect(report.rows[0].total.percent).toBe(20);
  });

  it("leaves the total target null when no column has a target", () => {
    const report = buildProductivityReport({
      authors: [author("a1", "Alice")],
      columns,
      articlesByColumn: { "nro-articles": [], "corner-posts": [] },
      targetMultiplier: 1,
    });
    expect(report.rows[0].total.target).toBeNull();
    expect(report.rows[0].total.percent).toBeNull();
  });

  it("ranks authors by total percentage descending", () => {
    const report = buildProductivityReport({
      authors: [
        author("a1", "Alice", [
          { columnKey: "nro-articles", monthlyTarget: 10 },
        ]),
        author("b1", "Bob", [{ columnKey: "nro-articles", monthlyTarget: 2 }]),
      ],
      columns,
      articlesByColumn: {
        "nro-articles": [
          article("n1", ["a1"]),
          article("n2", ["a1"]),
          article("n3", ["b1"]),
        ],
        "corner-posts": [],
      },
      targetMultiplier: 1,
    });
    expect(report.rows.map((row) => row.authorName)).toEqual(["Bob", "Alice"]);
  });

  it("ranks authors without targets below ranked authors, by actual count", () => {
    const report = buildProductivityReport({
      authors: [
        author("a1", "Alice"),
        author("b1", "Bob"),
        author("c1", "Carol", [
          { columnKey: "nro-articles", monthlyTarget: 100 },
        ]),
      ],
      columns,
      articlesByColumn: {
        "nro-articles": [
          article("n1", ["a1"]),
          article("n2", ["a1"]),
          article("n3", ["b1"]),
          article("n4", ["c1"]),
        ],
        "corner-posts": [],
      },
      targetMultiplier: 1,
    });
    expect(report.rows.map((row) => row.authorName)).toEqual([
      "Carol",
      "Alice",
      "Bob",
    ]);
  });

  it("breaks percentage ties alphabetically", () => {
    const report = buildProductivityReport({
      authors: [author("b1", "Bob"), author("a1", "Alice")],
      columns,
      articlesByColumn: {
        "nro-articles": [article("n1", ["a1", "b1"])],
        "corner-posts": [],
      },
      targetMultiplier: 1,
    });
    expect(report.rows.map((row) => row.authorName)).toEqual(["Alice", "Bob"]);
  });

  it("credits a co-authored piece to every author row", () => {
    const report = buildProductivityReport({
      authors: [author("a1", "Alice"), author("b1", "Bob")],
      columns,
      articlesByColumn: {
        "nro-articles": [article("n1", ["a1", "b1"])],
        "corner-posts": [],
      },
      targetMultiplier: 1,
    });
    expect(report.rows[0].sections[0].actual).toBe(1);
    expect(report.rows[1].sections[0].actual).toBe(1);
    expect(report.totals.sections[0].actual).toBe(2);
  });

  it("recomputes totals-row percentages from sums, not averages", () => {
    const report = buildProductivityReport({
      authors: [
        author("a1", "Alice", [
          { columnKey: "nro-articles", monthlyTarget: 1 },
        ]),
        author("b1", "Bob", [{ columnKey: "nro-articles", monthlyTarget: 9 }]),
      ],
      columns,
      articlesByColumn: {
        "nro-articles": [article("n1", ["a1"]), article("n2", ["b1"])],
        "corner-posts": [],
      },
      targetMultiplier: 1,
    });
    expect(report.totals.sections[0].target).toBe(10);
    expect(report.totals.sections[0].actual).toBe(2);
    expect(report.totals.sections[0].percent).toBe(20);
  });
});
