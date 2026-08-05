import { describe, expect, it } from "vitest";

import { trimToOptional } from "./trim-to-optional";

describe("trimToOptional", () => {
  it("returns trimmed non-empty strings", () => {
    expect(trimToOptional("  politics  ")).toBe("politics");
  });

  it("returns undefined for empty, whitespace, null, and undefined values", () => {
    expect(trimToOptional("")).toBeUndefined();
    expect(trimToOptional("   ")).toBeUndefined();
    expect(trimToOptional(null)).toBeUndefined();
    expect(trimToOptional(undefined)).toBeUndefined();
  });
});
