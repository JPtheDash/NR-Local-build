import { describe, expect, it } from "vitest";

import { isGiftPlanCode, packSize } from "@/lib/plans";

describe("isGiftPlanCode", () => {
  it("identifies gift plan codes", () => {
    expect(isGiftPlanCode("nr-gift-monthly")).toBe(true);
    expect(isGiftPlanCode("nr-gift-annual")).toBe(true);
  });

  it("rejects non-gift plan codes", () => {
    expect(isGiftPlanCode("nr-monthly")).toBe(false);
    expect(isGiftPlanCode("nrplus-annual")).toBe(false);
  });
});

describe("packSize", () => {
  it("parses the trailing number from credit item codes", () => {
    expect(packSize("nr-credits-10")).toBe(10);
    expect(packSize("nr-credits-5")).toBe(5);
  });

  it("returns null when no pack size is present", () => {
    expect(packSize("nr-credits")).toBeNull();
    expect(packSize("invalid")).toBeNull();
  });
});
