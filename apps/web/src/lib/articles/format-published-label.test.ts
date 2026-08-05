import { describe, expect, it } from "vitest";

import { formatPublishedLabel } from "@/lib/articles/format-published-label";

describe("formatPublishedLabel", () => {
  it("formats a morning UTC timestamp", () => {
    expect(formatPublishedLabel("2026-02-25T10:10:00Z")).toBe(
      "February 25, 2026 10:10 am",
    );
  });

  it("formats an evening UTC timestamp", () => {
    expect(formatPublishedLabel("2026-02-25T22:05:00Z")).toBe(
      "February 25, 2026 10:05 pm",
    );
  });

  it("returns an empty string when there is no publication date", () => {
    expect(formatPublishedLabel(null)).toBe("");
  });
});
