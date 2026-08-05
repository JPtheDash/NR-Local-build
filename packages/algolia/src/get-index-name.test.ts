import { describe, expect, it } from "vitest";

import { getIndexName } from "./get-index-name";

describe("getIndexName", () => {
  it("returns a dataset-prefixed index name", () => {
    expect(getIndexName("articles", "production")).toBe("production_articles");
  });
});
