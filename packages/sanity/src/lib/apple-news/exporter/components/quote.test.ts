import { describe, expect, it } from "vitest";

import { resolveTheme } from "../../theme";
import { createAnfRegistry } from "../registry";
import { buildBlockquoteComponent, buildPullquoteComponent } from "./quote";

describe("buildBlockquoteComponent", () => {
  it("builds the blockquote container with border and background", () => {
    const registry = createAnfRegistry();
    expect(
      buildBlockquoteComponent({
        text: "<p>Quoted</p>",
        format: "html",
        theme: resolveTheme(undefined),
        registry,
      }),
    ).toEqual({
      role: "container",
      layout: {
        columnStart: 0,
        columnSpan: 6,
        margin: { top: 20, bottom: 20 },
      },
      style: {
        backgroundColor: "#e1e1e1",
        border: {
          all: { width: 3, style: "solid", color: "#4f4f4f" },
          top: false,
          bottom: false,
          right: false,
        },
      },
      components: [
        {
          role: "quote",
          text: "<p>Quoted</p>",
          format: "html",
          layout: "blockquote-layout",
          textStyle: "default-blockquote-left",
        },
      ],
    });
    expect(registry.componentLayouts.get("blockquote-layout")).toEqual({
      contentInset: { top: true, bottom: true, left: true, right: true },
    });
  });

  it("omits the border when the style is none", () => {
    const registry = createAnfRegistry();
    const component = buildBlockquoteComponent({
      text: "<p>Quoted</p>",
      format: "html",
      theme: resolveTheme({ blockquote_border_style: "none" }),
      registry,
    });
    expect(component.style).not.toHaveProperty("border");
  });

  it("adds a dark conditional to the container style when dark colors exist", () => {
    const registry = createAnfRegistry();
    const component = buildBlockquoteComponent({
      text: "<p>Quoted</p>",
      format: "html",
      theme: resolveTheme({ blockquote_background_color_dark: "#111111" }),
      registry,
    });
    expect(component.style).toMatchObject({
      conditional: [
        {
          backgroundColor: "#111111",
          conditions: { minSpecVersion: "1.14", preferredColorScheme: "dark" },
        },
      ],
    });
  });
});

describe("buildPullquoteComponent", () => {
  it("builds the anchored pullquote container", () => {
    const registry = createAnfRegistry();
    expect(
      buildPullquoteComponent({
        text: "A bold statement",
        theme: resolveTheme(undefined),
        registry,
      }),
    ).toEqual({
      role: "container",
      layout: { columnStart: 3, columnSpan: 4 },
      anchor: {
        targetComponentIdentifier: "pullquoteAnchor",
        originAnchorPosition: "top",
        targetAnchorPosition: "top",
        rangeStart: 0,
        rangeLength: 10,
      },
      components: [
        {
          role: "quote",
          text: "A bold statement",
          format: "html",
          textStyle: "default-pullquote-left",
          layout: "pullquote-layout",
          style: {
            border: {
              all: { width: 3, style: "solid", color: "#53585f" },
              left: false,
              right: false,
            },
          },
        },
      ],
    });
    expect(registry.componentLayouts.get("pullquote-layout")).toEqual({
      margin: { top: 12, bottom: 12 },
    });
  });

  it("omits the border style when set to none", () => {
    const registry = createAnfRegistry();
    const component = buildPullquoteComponent({
      text: "A bold statement",
      theme: resolveTheme({ pullquote_border_style: "none" }),
      registry,
    });
    const quote = (component.components as Record<string, unknown>[])[0];
    expect(quote).not.toHaveProperty("style");
  });

  it("escapes HTML in the pullquote text", () => {
    const registry = createAnfRegistry();
    const component = buildPullquoteComponent({
      text: "Fish & chips",
      theme: resolveTheme(undefined),
      registry,
    });
    const quote = (component.components as Record<string, unknown>[])[0];
    expect(quote).toMatchObject({ text: "Fish &amp; chips" });
  });
});
