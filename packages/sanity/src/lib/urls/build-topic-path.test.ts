import { describe, expect, it } from "vitest";

import { buildTopicPath } from "./build-topic-path";

describe("buildTopicPath", () => {
  it("returns null when slug is missing", () => {
    expect(buildTopicPath(null)).toBeNull();
    expect(buildTopicPath("")).toBeNull();
    expect(buildTopicPath("   ")).toBeNull();
  });

  it("builds a flat topic path", () => {
    expect(buildTopicPath("election-2024")).toBe("/topics/election-2024");
  });
});
