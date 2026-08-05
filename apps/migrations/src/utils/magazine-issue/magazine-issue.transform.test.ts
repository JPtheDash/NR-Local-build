import type { WpExtractItem } from "@nr/wordpress-to-sanity/transform";
import { describe, expect, it } from "vitest";

import { transform } from "./magazine-issue.transform";

const postItem = (post: Record<string, unknown>): WpExtractItem => ({
  post: { post_title: "May 2026", post_name: "may-2026", ...post },
});

describe("transform", () => {
  it("derives a normalized slug from the title", () => {
    const document = transform(
      postItem({ post_title: "March  5, 2012", post_name: "march-5-2012" }),
    );

    expect(document?.slug).toEqual({ _type: "slug", current: "march-5-2012" });
  });

  it("decodes HTML entities in the title before slugifying", () => {
    const document = transform(
      postItem({
        post_title: "Guns &amp; Butter",
        post_name: "guns-and-butter",
      }),
    );

    expect(document?.slug).toEqual({ _type: "slug", current: "guns-butter" });
  });

  it("derives the slug from the title, not the raw WordPress post_name", () => {
    const document = transform(
      postItem({
        post_title: "March 19, 2018",
        post_name: "march-10-2010",
      }),
    );

    expect(document?.slug).toEqual({
      _type: "slug",
      current: "march-19-2018",
    });
  });
});
