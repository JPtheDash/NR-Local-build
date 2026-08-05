import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useCssVariableValue } from "@/hooks/use-css-variable-value";

vi.unmock("@/hooks/use-css-variable-value");

const observeMock = vi.fn();
const disconnectMock = vi.fn();

beforeEach(() => {
  class ResizeObserverStub {
    observe = observeMock;
    disconnect = disconnectMock;
    unobserve = vi.fn();
  }
  vi.stubGlobal("ResizeObserver", ResizeObserverStub);
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function addNationalReviewElement(cssVars: Record<string, string> = {}) {
  const el = document.createElement("div");
  el.className = "nationalreview";
  document.body.append(el);

  vi.spyOn(window, "getComputedStyle").mockReturnValue({
    fontSize: "16px",
    getPropertyValue: (prop: string) => cssVars[prop] ?? "",
  } as unknown as CSSStyleDeclaration);

  return el;
}

describe("useCssVariableValue", () => {
  it("returns an empty record when no .nationalreview element is in the DOM", () => {
    const { result } = renderHook(() =>
      useCssVariableValue(["--breakpoint-sm"]),
    );
    expect(result.current).toEqual({});
  });

  it("returns undefined for a variable with no computed value", () => {
    addNationalReviewElement();
    const { result } = renderHook(() =>
      useCssVariableValue(["--breakpoint-sm"]),
    );
    expect(result.current["--breakpoint-sm"]).toBeUndefined();
  });

  it.each([
    {
      description: "returns the pixel value unchanged",
      cssValue: "640px",
      expected: "640px",
    },
    {
      description: "converts a rem value to px using the root font size",
      cssValue: "40rem",
      expected: "640px",
    },
    {
      description: "converts an em value to px using the root font size",
      cssValue: "48em",
      expected: "768px",
    },
    {
      description: "trims whitespace from the CSS variable value",
      cssValue: "  640px  ",
      expected: "640px",
    },
  ])("$description", ({ cssValue, expected }) => {
    addNationalReviewElement({ "--breakpoint-sm": cssValue });
    const { result } = renderHook(() =>
      useCssVariableValue(["--breakpoint-sm"]),
    );
    expect(result.current["--breakpoint-sm"]).toBe(expected);
  });

  it("reads multiple CSS variables in one call", () => {
    addNationalReviewElement({
      "--breakpoint-sm": "640px",
      "--breakpoint-md": "768px",
    });
    const { result } = renderHook(() =>
      useCssVariableValue(["--breakpoint-sm", "--breakpoint-md"]),
    );
    expect(result.current["--breakpoint-sm"]).toBe("640px");
    expect(result.current["--breakpoint-md"]).toBe("768px");
  });

  it("observes the .nationalreview element with a ResizeObserver", () => {
    const el = addNationalReviewElement();
    renderHook(() => useCssVariableValue(["--breakpoint-sm"]));
    expect(observeMock).toHaveBeenCalledWith(el);
  });

  it("disconnects the ResizeObserver when the hook unmounts", () => {
    addNationalReviewElement();
    const { unmount } = renderHook(() =>
      useCssVariableValue(["--breakpoint-sm"]),
    );
    unmount();
    expect(disconnectMock).toHaveBeenCalled();
  });
});
