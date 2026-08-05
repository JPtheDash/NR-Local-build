import { describe, expect, it } from "vitest";

import { selectListingHeaderLayout } from "@/sanity/select-listing-header-layout";

describe("selectListingHeaderLayout", () => {
  it("gives an L1 topic with a newsletter the series layout", () => {
    expect(
      selectListingHeaderLayout({
        entityType: "topic",
        newsletterId: "corner",
      }),
    ).toBe("series");
  });

  it("gives an L1 topic without a newsletter the topic layout", () => {
    expect(selectListingHeaderLayout({ entityType: "topic" })).toBe("topic");
  });

  it("always gives a section the series layout", () => {
    expect(selectListingHeaderLayout({ entityType: "section" })).toBe("series");
    expect(
      selectListingHeaderLayout({
        entityType: "section",
        newsletterId: "weekly",
      }),
    ).toBe("series");
  });

  it("keeps an L2 topic on the topic layout even holding a stale newsletter", () => {
    expect(
      selectListingHeaderLayout({
        entityType: "topic",
        hasParentTopic: true,
        newsletterId: "the-daily",
      }),
    ).toBe("topic");
  });
});
