import { describe, expect, it } from "vitest";

import { isRecord } from "./is-record";

describe("isRecord", () => {
  it("returns true for plain objects", () => {
    expect(isRecord({ slug: "politics" })).toBe(true);
  });

  it("returns false for null, arrays, and primitives", () => {
    expect(isRecord(null)).toBe(false);
    expect(isRecord([])).toBe(false);
    expect(isRecord("topic")).toBe(false);
    expect(isRecord(undefined)).toBe(false);
  });
});
