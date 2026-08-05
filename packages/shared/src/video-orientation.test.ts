import { describe, expect, it } from "vitest";

import {
  DEFAULT_VIDEO_ORIENTATION,
  VIDEO_ORIENTATIONS,
} from "./video-orientation";

describe("video orientation", () => {
  it("offers exactly the horizontal and vertical options", () => {
    expect(VIDEO_ORIENTATIONS).toEqual([
      { title: "Horizontal", value: "horizontal" },
      { title: "Vertical", value: "vertical" },
    ]);
  });

  it("defaults to horizontal", () => {
    expect(DEFAULT_VIDEO_ORIENTATION).toBe("horizontal");
  });
});
