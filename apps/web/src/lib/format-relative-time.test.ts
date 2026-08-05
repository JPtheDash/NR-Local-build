import { describe, expect, it } from "vitest";

import { formatRelativeTime } from "@/lib/format-relative-time";

const NOW = new Date("2026-07-14T12:00:00Z");

describe("formatRelativeTime", () => {
  it("formats hours", () => {
    expect(formatRelativeTime("2026-07-14T10:00:00Z", NOW)).toBe("2 hours ago");
  });

  it("formats minutes", () => {
    expect(formatRelativeTime("2026-07-14T11:15:00Z", NOW)).toBe(
      "45 minutes ago",
    );
  });

  it("formats days", () => {
    expect(formatRelativeTime("2026-07-11T12:00:00Z", NOW)).toBe("3 days ago");
  });

  it("formats weeks", () => {
    expect(formatRelativeTime("2026-06-29T12:00:00Z", NOW)).toBe("2 weeks ago");
  });

  it("formats months", () => {
    expect(formatRelativeTime("2026-05-01T12:00:00Z", NOW)).toBe(
      "2 months ago",
    );
  });

  it("formats years", () => {
    expect(formatRelativeTime("2024-07-01T12:00:00Z", NOW)).toBe("2 years ago");
  });

  it("clamps future dates to the present", () => {
    expect(formatRelativeTime("2026-07-14T13:00:00Z", NOW)).toBe("now");
  });

  it("returns undefined for an invalid date", () => {
    expect(formatRelativeTime("not-a-date", NOW)).toBeUndefined();
  });
});
