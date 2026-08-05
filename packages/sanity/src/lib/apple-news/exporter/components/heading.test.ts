import { describe, expect, it } from "vitest";

import { resolveTheme } from "../../theme";
import { createAnfRegistry } from "../registry";
import { buildHeadingComponent } from "./heading";

describe("buildHeadingComponent", () => {
  it("builds a heading2 component with matching style and layout", () => {
    const registry = createAnfRegistry();
    expect(
      buildHeadingComponent({
        level: 2,
        text: "Section Two",
        format: "html",
        theme: resolveTheme(undefined),
        registry,
      }),
    ).toEqual({
      role: "heading2",
      text: "Section Two",
      format: "html",
      textStyle: "default-heading-2",
      layout: "heading-layout-2",
    });
    expect(registry.componentLayouts.get("heading-layout-2")).toEqual({
      columnStart: 0,
      columnSpan: 6,
      margin: { top: 15, bottom: 15 },
    });
  });

  it("builds each supported heading level", () => {
    const registry = createAnfRegistry();
    const theme = resolveTheme(undefined);
    expect(
      buildHeadingComponent({
        level: 1,
        text: "H",
        format: "html",
        theme,
        registry,
      }).role,
    ).toBe("heading1");
    expect(
      buildHeadingComponent({
        level: 3,
        text: "H",
        format: "html",
        theme,
        registry,
      }).role,
    ).toBe("heading3");
    expect(
      buildHeadingComponent({
        level: 4,
        text: "H",
        format: "html",
        theme,
        registry,
      }).role,
    ).toBe("heading4");
    expect(
      buildHeadingComponent({
        level: 5,
        text: "H",
        format: "html",
        theme,
        registry,
      }).role,
    ).toBe("heading5");
    expect(
      buildHeadingComponent({
        level: 6,
        text: "H",
        format: "html",
        theme,
        registry,
      }).role,
    ).toBe("heading6");
  });
});
