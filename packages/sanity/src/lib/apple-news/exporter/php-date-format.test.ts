import { describe, expect, it } from "vitest";

import {
  applyAuthorFormat,
  applyDateFormat,
  formatPhpDate,
  joinAuthorNames,
} from "./php-date-format";

const date = new Date("2026-03-05T14:30:07.000Z");

describe("formatPhpDate", () => {
  it("formats the plugin default format", () => {
    expect(formatPhpDate("M j, Y | g:i A", date)).toBe("Mar 5, 2026 | 2:30 PM");
  });

  it("formats full day, month, and ordinal tokens", () => {
    expect(formatPhpDate("l, F jS Y", date)).toBe("Thursday, March 5th 2026");
  });

  it("formats padded time tokens", () => {
    expect(formatPhpDate("d/m/y H:i:s", date)).toBe("05/03/26 14:30:07");
  });

  it("formats 12-hour midnight as 12 am", () => {
    expect(formatPhpDate("g:i a", new Date("2026-03-05T00:30:00.000Z"))).toBe(
      "12:30 am",
    );
  });

  it("treats backslash-escaped characters as literals", () => {
    expect(formatPhpDate(String.raw`\D\a\y: D`, date)).toBe("Day: Thu");
  });

  it("passes unknown tokens through literally", () => {
    expect(formatPhpDate("Y-m-d @ H:i", date)).toBe("2026-03-05 @ 14:30");
  });

  it("formats day-of-week, day-of-year, and week tokens", () => {
    expect(formatPhpDate("N w z W t", date)).toBe("4 4 63 10 31");
  });
});

describe("joinAuthorNames", () => {
  it("returns an empty string for no authors", () => {
    expect(joinAuthorNames([])).toBe("");
  });

  it("returns a single author unchanged", () => {
    expect(joinAuthorNames(["Jane Smith"])).toBe("Jane Smith");
  });

  it("joins two authors with and", () => {
    expect(joinAuthorNames(["Jane Smith", "John Doe"])).toBe(
      "Jane Smith and John Doe",
    );
  });

  it("joins three authors with commas and a final and", () => {
    expect(joinAuthorNames(["Jane Smith", "John Doe", "Ann Lee"])).toBe(
      "Jane Smith, John Doe and Ann Lee",
    );
  });
});

describe("applyAuthorFormat", () => {
  it("replaces the author token", () => {
    expect(applyAuthorFormat("By #author#", ["Jane Smith"])).toBe(
      "By Jane Smith",
    );
  });

  it("replaces the author token with joined names", () => {
    expect(applyAuthorFormat("By #author#", ["Jane Smith", "John Doe"])).toBe(
      "By Jane Smith and John Doe",
    );
  });
});

describe("applyDateFormat", () => {
  it("applies the default hash-delimited date format", () => {
    expect(applyDateFormat("#M j, Y | g:i A#", date)).toBe(
      "Mar 5, 2026 | 2:30 PM",
    );
  });

  it("leaves the author token for the author formatter", () => {
    expect(applyDateFormat("By #author# | #M j, Y#", date)).toBe(
      "By #author# | Mar 5, 2026",
    );
  });

  it("removes date segments when no date is available", () => {
    expect(applyDateFormat("Published #M j, Y#", undefined)).toBe("Published ");
  });

  it("supports byline generation with author and date formats combined", () => {
    const byline = applyDateFormat(
      applyAuthorFormat("By #author# | #M j, Y | g:i A#", [
        "Jane Smith",
        "John Doe",
      ]),
      date,
    );
    expect(byline).toBe("By Jane Smith and John Doe | Mar 5, 2026 | 2:30 PM");
  });
});
