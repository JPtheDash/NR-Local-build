import { describe, expect, it } from "vitest";

import { buildPaymentReport } from "./payment-report";
import { buildProductivityReport } from "./productivity-report";
import { buildPaymentCsv, buildProductivityCsv } from "./report-csv";
import type { ReportColumn } from "./report-types";

const columns: ReportColumn[] = [
  { key: "nro-articles", title: "NRO Articles", filter: "true" },
];

describe("buildProductivityCsv", () => {
  it("renders header groups, ranked rows, and the NR Totals row", () => {
    const report = buildProductivityReport({
      authors: [
        {
          _id: "a1",
          name: "Alice",
          sectionTargets: [{ columnKey: "nro-articles", monthlyTarget: 4 }],
          ratePerArticle: null,
        },
      ],
      columns,
      articlesByColumn: {
        "nro-articles": [
          {
            _id: "n1",
            title: "Piece",
            publicationDate: "2026-04-01",
            authorRefs: ["a1"],
          },
          {
            _id: "n2",
            title: "Other",
            publicationDate: "2026-04-02",
            authorRefs: ["a1"],
          },
        ],
      },
      targetMultiplier: 1,
    });
    const csv = buildProductivityCsv(report, columns, "Total Web Pieces");
    const lines = csv.split("\n");
    expect(lines[0]).toBe("Rank,Author,NRO Articles,,,Total Web Pieces,,");
    expect(lines[1]).toBe(",,Target,Actual,%,Target,Actual,%");
    expect(lines[2]).toBe("50,Alice,4,2,50,4,2,50");
    expect(lines[3]).toBe("50,NR Totals,4,2,50,4,2,50");
  });

  it("escapes commas and quotes in author names", () => {
    const report = buildProductivityReport({
      authors: [
        {
          _id: "a1",
          name: 'Smith, Jr. "Ace"',
          sectionTargets: null,
          ratePerArticle: null,
        },
      ],
      columns,
      articlesByColumn: { "nro-articles": [] },
      targetMultiplier: 1,
    });
    const csv = buildProductivityCsv(report, columns, "Total Web Pieces");
    expect(csv).toContain('"Smith, Jr. ""Ace"""');
  });
});

describe("buildPaymentCsv", () => {
  it("renders payment rows, totals, and the per-article breakdown", () => {
    const report = buildPaymentReport({
      authors: [
        { _id: "f1", name: "Frank", sectionTargets: null, ratePerArticle: 250 },
      ],
      columns,
      articlesByColumn: {
        "nro-articles": [
          {
            _id: "p1",
            title: "Freelance Piece",
            publicationDate: "2026-04-05T12:00:00Z",
            authorRefs: ["f1"],
          },
        ],
      },
    });
    const csv = buildPaymentCsv(report, columns);
    const lines = csv.split("\n");
    expect(lines[0]).toBe(
      "Author,NRO Articles,Total Articles,Rate,Amount Owed",
    );
    expect(lines[1]).toBe("Frank,1,1,250,250");
    expect(lines[2]).toBe("Totals,,1,,250");
    expect(lines[4]).toBe("Author,Article,Publication Date");
    expect(lines[5]).toBe("Frank,Freelance Piece,2026-04-05T12:00:00Z");
  });
});
