import { describe, expect, it } from "vitest";

import { createReadDepthState } from "./read-depth";

describe("createReadDepthState", () => {
  it("returns the highest watermark newly reached, collapsing multiple crossed in one tick", () => {
    const state = createReadDepthState();

    expect(state.cross(30)).toBe(25);
    expect(state.cross(30)).toBeUndefined();
    expect(state.cross(80)).toBe(75);
    expect(state.cross(100)).toBe(100);
  });

  it("returns undefined when no new watermark is reached", () => {
    const state = createReadDepthState();

    expect(state.cross(10)).toBeUndefined();
    state.cross(80);
    expect(state.cross(90)).toBeUndefined();
  });

  it("tracks the maximum depth seen, ignoring backward scrolls", () => {
    const state = createReadDepthState();

    state.cross(60);
    state.cross(20);

    expect(state.max()).toBe(60);
  });

  it("collapses a jump to the bottom into a single max watermark", () => {
    const state = createReadDepthState();

    expect(state.cross(100)).toBe(100);
  });
});
