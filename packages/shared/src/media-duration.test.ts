import { describe, expect, it } from "vitest";

import { formatDurationLabel, parseIso8601Duration } from "./media-duration";

describe("parseIso8601Duration", () => {
  it("parses hours, minutes, and seconds", () => {
    expect(parseIso8601Duration("PT1H3M40S")).toBe(3820);
  });

  it("parses minutes and seconds", () => {
    expect(parseIso8601Duration("PT11M30S")).toBe(690);
  });

  it("parses seconds only", () => {
    expect(parseIso8601Duration("PT45S")).toBe(45);
  });

  it("parses hours only", () => {
    expect(parseIso8601Duration("PT2H")).toBe(7200);
  });

  it("returns undefined for invalid input", () => {
    expect(parseIso8601Duration("PT")).toBeUndefined();
    expect(parseIso8601Duration("1:03:40")).toBeUndefined();
    expect(parseIso8601Duration("")).toBeUndefined();
  });
});

describe("formatDurationLabel", () => {
  it("formats sub-minute durations", () => {
    expect(formatDurationLabel(45)).toBe("0:45");
  });

  it("formats minute durations", () => {
    expect(formatDurationLabel(690)).toBe("11:30");
  });

  it("formats hour durations with padded minutes", () => {
    expect(formatDurationLabel(3820)).toBe("1:03:40");
  });

  it("rounds fractional seconds", () => {
    expect(formatDurationLabel(689.6)).toBe("11:30");
  });

  it("returns undefined for invalid input", () => {
    expect(formatDurationLabel(-1)).toBeUndefined();
    expect(formatDurationLabel(NaN)).toBeUndefined();
  });
});
