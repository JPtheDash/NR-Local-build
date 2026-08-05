import { describe, expect, it } from "vitest";

import { resolveSectionUrls } from "@/lib/apple-news/resolve-sections";

describe("resolveSectionUrls", () => {
  it("returns manual sections when automation is turned off", () => {
    const result = resolveSectionUrls({
      manualSections: ["https://news-api.apple.com/sections/manual-1"],
      useAutomationSections: false,
      topicIds: ["topic-1"],
      sectionId: "section-1",
      rules: [{ field: "links.sections", value: "auto-1", topicId: "topic-1" }],
    });

    expect(result).toEqual(["https://news-api.apple.com/sections/manual-1"]);
  });

  it("returns an intentionally empty manual selection when automation is off", () => {
    const result = resolveSectionUrls({
      manualSections: [],
      useAutomationSections: false,
      topicIds: ["topic-1"],
      sectionId: undefined,
      rules: [{ field: "links.sections", value: "auto-1", topicId: "topic-1" }],
    });

    expect(result).toEqual([]);
  });

  it("adds sections from rules matched by topic", () => {
    const result = resolveSectionUrls({
      manualSections: null,
      useAutomationSections: true,
      topicIds: ["topic-1"],
      sectionId: undefined,
      rules: [
        { field: "links.sections", value: "auto-1", topicId: "topic-1" },
        { field: "links.sections", value: "auto-2", topicId: "topic-other" },
      ],
    });

    expect(result).toEqual(["https://news-api.apple.com/sections/auto-1"]);
  });

  it("adds sections from rules matched by article section", () => {
    const result = resolveSectionUrls({
      manualSections: null,
      useAutomationSections: true,
      topicIds: [],
      sectionId: "section-1",
      rules: [
        { field: "links.sections", value: "auto-3", sectionId: "section-1" },
      ],
    });

    expect(result).toEqual(["https://news-api.apple.com/sections/auto-3"]);
  });

  it("collects every matching rule and dedupes repeated section ids", () => {
    const result = resolveSectionUrls({
      manualSections: null,
      useAutomationSections: true,
      topicIds: ["topic-1", "topic-2"],
      sectionId: "section-1",
      rules: [
        { field: "links.sections", value: "auto-1", topicId: "topic-1" },
        { field: "links.sections", value: "auto-2", topicId: "topic-2" },
        { field: "links.sections", value: "auto-1", sectionId: "section-1" },
        { field: "isHidden", value: "true", topicId: "topic-1" },
      ],
    });

    expect(result).toEqual([
      "https://news-api.apple.com/sections/auto-1",
      "https://news-api.apple.com/sections/auto-2",
    ]);
  });

  it("returns an empty array when nothing is selected and no rule matches", () => {
    const result = resolveSectionUrls({
      manualSections: null,
      useAutomationSections: undefined,
      topicIds: ["topic-1"],
      sectionId: undefined,
      rules: [
        { field: "links.sections", value: "auto-1", topicId: "topic-other" },
      ],
    });

    expect(result).toEqual([]);
  });
});
