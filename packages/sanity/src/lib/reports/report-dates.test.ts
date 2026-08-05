import { describe, expect, it } from "vitest";

import {
  addDays,
  firstDayOfMonth,
  inclusiveRangeToQueryBounds,
  isIsoDate,
  lastDayOfMonth,
  targetMultiplier,
} from "./report-dates";

describe("isIsoDate", () => {
  it("accepts YYYY-MM-DD", () => {
    expect(isIsoDate("2026-04-01")).toBe(true);
  });

  it("rejects other formats", () => {
    expect(isIsoDate("4/1/2026")).toBe(false);
  });
});

describe("addDays", () => {
  it("adds a day across a month boundary", () => {
    expect(addDays("2026-04-30", 1)).toBe("2026-05-01");
  });

  it("adds a day across a leap-year February", () => {
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
  });
});

describe("inclusiveRangeToQueryBounds", () => {
  it("returns date-only bounds inclusive of the first and last day", () => {
    const { startDate, endExclusiveDate } = inclusiveRangeToQueryBounds(
      "2026-04-01",
      "2026-04-30",
    );
    expect(startDate).toBe("2026-04-01");
    expect(endExclusiveDate).toBe("2026-05-01");
  });

  it("converts an April range to Eastern Daylight Time instant boundaries", () => {
    const { startInstant, endExclusiveInstant } = inclusiveRangeToQueryBounds(
      "2026-04-01",
      "2026-04-30",
    );
    expect(startInstant).toBe("2026-04-01T04:00:00.000Z");
    expect(endExclusiveInstant).toBe("2026-05-01T04:00:00.000Z");
  });

  it("converts a January range to Eastern Standard Time instant boundaries", () => {
    const { startInstant, endExclusiveInstant } = inclusiveRangeToQueryBounds(
      "2026-01-01",
      "2026-01-31",
    );
    expect(startInstant).toBe("2026-01-01T05:00:00.000Z");
    expect(endExclusiveInstant).toBe("2026-02-01T05:00:00.000Z");
  });

  it("includes a late-evening Eastern created-at on the end date", () => {
    const { endExclusiveInstant } = inclusiveRangeToQueryBounds(
      "2026-04-01",
      "2026-04-30",
    );
    const lateEasternCreatedAt = "2026-05-01T02:30:00.000Z";
    expect(lateEasternCreatedAt < endExclusiveInstant).toBe(true);
  });
});

describe("targetMultiplier", () => {
  it("is 1 for a single whole calendar month", () => {
    expect(targetMultiplier("2026-04-01", "2026-04-30")).toBe(1);
  });

  it("is 3 for a whole quarter", () => {
    expect(targetMultiplier("2026-01-01", "2026-03-31")).toBe(3);
  });

  it("prorates a partial range by average month length", () => {
    expect(targetMultiplier("2026-04-01", "2026-04-15")).toBeCloseTo(
      15 / 30.4375,
    );
  });

  it("treats February as a whole month", () => {
    expect(targetMultiplier("2026-02-01", "2026-02-28")).toBe(1);
  });
});

describe("firstDayOfMonth", () => {
  it("returns the first day for a 1-based month", () => {
    expect(firstDayOfMonth(2026, 7)).toBe("2026-07-01");
  });

  it("zero-pads a single-digit month", () => {
    expect(firstDayOfMonth(2026, 3)).toBe("2026-03-01");
  });
});

describe("lastDayOfMonth", () => {
  it("returns the last day of a 31-day month", () => {
    expect(lastDayOfMonth(2026, 7)).toBe("2026-07-31");
  });

  it("returns the last day of December", () => {
    expect(lastDayOfMonth(2026, 12)).toBe("2026-12-31");
  });

  it("accounts for a leap-year February", () => {
    expect(lastDayOfMonth(2028, 2)).toBe("2028-02-29");
  });
});
