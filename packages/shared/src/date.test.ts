import { describe, expect, it } from "vitest";

import { toUnixSeconds } from "./date";

describe("toUnixSeconds", () => {
  it("converts a Date to whole unix seconds", () => {
    expect(toUnixSeconds(new Date("2024-01-01T00:00:00.000Z"))).toBe(
      1704067200,
    );
  });

  it("floors partial seconds from the millisecond timestamp", () => {
    expect(toUnixSeconds(new Date("2024-01-01T00:00:00.999Z"))).toBe(
      1704067200,
    );
  });

  it("returns null for null", () => {
    expect(toUnixSeconds(null)).toBeNull();
  });

  it("returns null for undefined", () => {
    expect(toUnixSeconds(undefined)).toBeNull();
  });

  it("handles the unix epoch", () => {
    expect(toUnixSeconds(new Date(0))).toBe(0);
  });
});
