import { describe, expect, it } from "vitest";

import { deactivatedItemValues, emptyItemValues } from "./item-values";

describe("emptyItemValues", () => {
  it("defaults sets to empty arrays and active to true", () => {
    const values = emptyItemValues();

    expect(values.topics).toEqual([]);
    expect(values.authors).toEqual([]);
    expect(values.guests).toEqual([]);
    expect(values.featuredArticleIds).toEqual([]);
    expect(values.bylines).toBe("[]");
    expect(values.active).toBe(true);
    expect(values.cmsContentType).toBeNull();
  });
});

describe("deactivatedItemValues", () => {
  it("deactivates with a wall-clock sync stamp", () => {
    const values = deactivatedItemValues();

    expect(values.active).toBe(false);
    expect(Date.parse(String(values.updatedAt))).not.toBeNaN();
  });
});
