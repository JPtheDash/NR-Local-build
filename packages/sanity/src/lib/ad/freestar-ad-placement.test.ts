import { describe, expect, it } from "vitest";

import { getFreestarPlacementName } from "./freestar-ad-placement";

describe("getFreestarPlacementId", () => {
  it("builds the runtime Freestar placement id for a variant", () => {
    expect(getFreestarPlacementName("billboard")).toBe(
      "nationalreview-com_new_billboard",
    );
  });

  it("builds a distinct id per variant", () => {
    expect(getFreestarPlacementName("mediumRectangle")).toBe(
      "nationalreview-com_new_mediumRectangle",
    );
  });
});
