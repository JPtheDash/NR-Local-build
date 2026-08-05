import { describe, expect, it } from "vitest";

import { authorTrackOffsetStyle } from "@/components/AuthorContentPackage/author-content-package-track-offset";

describe("authorTrackOffsetStyle", () => {
  it("centers an odd row on the space left over by its slides", () => {
    expect(authorTrackOffsetStyle(7).marginInlineStart).toBe(
      "calc(((100% - 7 * var(--author-slide-width)) / 2) + clamp(0px, ((100% - 7 * var(--author-slide-width)) / 2) * -1000, 0px))",
    );
  });

  it("adds half a slide to an even row so it matches embla's centered slide", () => {
    expect(authorTrackOffsetStyle(8).marginInlineStart).toBe(
      "calc(((100% - 8 * var(--author-slide-width)) / 2) + clamp(0px, ((100% - 8 * var(--author-slide-width)) / 2) * -1000, var(--author-slide-width) / 2))",
    );
  });
});
