import type { SanityDocument } from "sanity";
import { describe, expect, it } from "vitest";

import { isL2Topic } from "./topic";

const topicDocument = (parent?: unknown): SanityDocument => ({
  _id: "topic-1",
  _type: "topic",
  _createdAt: "",
  _updatedAt: "",
  _rev: "",
  ...(parent === undefined ? {} : { parent }),
});

describe("isL2Topic", () => {
  it("treats a topic with a parent reference as an L2", () => {
    expect(isL2Topic(topicDocument({ _ref: "topic-parent" }))).toBe(true);
  });

  it("treats a topic without a parent as an L1", () => {
    expect(isL2Topic(topicDocument())).toBe(false);
  });

  it("treats a new, unsaved document as an L1", () => {
    expect(isL2Topic(undefined)).toBe(false);
  });
});
