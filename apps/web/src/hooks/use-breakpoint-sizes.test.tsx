import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { ALL_UNDEFINED } = vi.hoisted(() => ({
  ALL_UNDEFINED: {
    "--breakpoint-sm": undefined,
    "--breakpoint-md": undefined,
    "--breakpoint-lg": undefined,
    "--breakpoint-xl": undefined,
  },
}));

vi.mock("@/hooks/use-css-variable-value", () => ({
  useCssVariableValue: vi.fn(() => ALL_UNDEFINED),
}));

import { useCssVariableValue } from "@/hooks/use-css-variable-value";

import {
  DEFAULT_BREAKPOINTS_SIZES,
  useBreakpointSizes,
} from "@/hooks/use-breakpoint-sizes";

beforeEach(() => {
  vi.mocked(useCssVariableValue).mockReturnValue(ALL_UNDEFINED);
});

describe("useBreakpointSizes", () => {
  it("returns the default sizes when all CSS variables are undefined", () => {
    const { result } = renderHook(() => useBreakpointSizes());
    expect(result.current).toEqual(DEFAULT_BREAKPOINTS_SIZES);
  });

  it("parses a pixel value for the sm breakpoint", () => {
    vi.mocked(useCssVariableValue).mockReturnValue({
      ...ALL_UNDEFINED,
      "--breakpoint-sm": "480px",
    });
    const { result } = renderHook(() => useBreakpointSizes());
    expect(result.current.sm).toBe(480);
  });

  it("parses all four breakpoint values when all variables are set", () => {
    vi.mocked(useCssVariableValue).mockReturnValue({
      "--breakpoint-sm": "480px",
      "--breakpoint-md": "720px",
      "--breakpoint-lg": "960px",
      "--breakpoint-xl": "1280px",
    });
    const { result } = renderHook(() => useBreakpointSizes());
    expect(result.current).toEqual({ sm: 480, md: 720, lg: 960, xl: 1280 });
  });

  it("falls back to defaults for any variable that is undefined", () => {
    vi.mocked(useCssVariableValue).mockReturnValue({
      "--breakpoint-sm": "480px",
      "--breakpoint-md": undefined,
      "--breakpoint-lg": undefined,
      "--breakpoint-xl": undefined,
    });
    const { result } = renderHook(() => useBreakpointSizes());
    expect(result.current.sm).toBe(480);
    expect(result.current.md).toBe(DEFAULT_BREAKPOINTS_SIZES.md);
    expect(result.current.lg).toBe(DEFAULT_BREAKPOINTS_SIZES.lg);
    expect(result.current.xl).toBe(DEFAULT_BREAKPOINTS_SIZES.xl);
  });
});
