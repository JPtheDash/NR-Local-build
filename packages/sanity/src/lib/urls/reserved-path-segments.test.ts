import { describe, expect, it } from "vitest";

import { isReservedTopLevelSegment } from "./reserved-path-segments";

describe("isReservedTopLevelSegment", () => {
  it("flags reserved route segments", () => {
    expect(isReservedTopLevelSegment("authors")).toBe(true);
    expect(isReservedTopLevelSegment("magazine")).toBe(true);
  });

  it("allows an ordinary section slug", () => {
    expect(isReservedTopLevelSegment("foreign-affairs")).toBe(false);
  });
});
