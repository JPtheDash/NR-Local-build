import { useIsInBreakpoint } from "@/hooks/use-is-in-breakpoint";
import { stubMatchMedia } from "@/lib/test/match-media-mock";

import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("useIsInBreakpoint", () => {
  it("returns true for an unconstrained criterion at any viewport width", () => {
    stubMatchMedia(0);
    const { result } = renderHook(() => useIsInBreakpoint([{}]));
    expect(result.current).toEqual([true]);
  });

  it("returns true when viewport meets the min-width boundary exactly", () => {
    stubMatchMedia(768);
    const { result } = renderHook(() => useIsInBreakpoint([{ min: "md" }]));
    expect(result.current).toEqual([true]);
  });

  it("returns false when viewport is below the min-width boundary", () => {
    stubMatchMedia(767);
    const { result } = renderHook(() => useIsInBreakpoint([{ min: "md" }]));
    expect(result.current).toEqual([false]);
  });

  it("returns true when viewport is within the max-width bound", () => {
    stubMatchMedia(600);
    const { result } = renderHook(() => useIsInBreakpoint([{ max: "md" }]));
    expect(result.current).toEqual([true]);
  });

  it("returns false when viewport exceeds the max-width bound", () => {
    stubMatchMedia(1024);
    const { result } = renderHook(() => useIsInBreakpoint([{ max: "md" }]));
    expect(result.current).toEqual([false]);
  });

  it("returns true when viewport is within both min and max bounds", () => {
    stubMatchMedia(900);
    const { result } = renderHook(() =>
      useIsInBreakpoint([{ min: "md", max: "lg" }]),
    );
    expect(result.current).toEqual([true]);
  });

  it("evaluates multiple criteria independently", () => {
    stubMatchMedia(900);
    const { result } = renderHook(() =>
      useIsInBreakpoint([{ min: "md" }, { min: "lg" }]),
    );
    expect(result.current).toEqual([true, false]);
  });
});
