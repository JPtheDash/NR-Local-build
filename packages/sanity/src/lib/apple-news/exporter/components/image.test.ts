import { describe, expect, it } from "vitest";

import { resolveTheme } from "../../theme";
import { APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS } from "../input-types";
import { createAnfRegistry } from "../registry";
import { buildImageComponent } from "./image";

describe("buildImageComponent", () => {
  it("builds a bare photo without a caption", () => {
    const registry = createAnfRegistry();
    expect(
      buildImageComponent({
        url: "https://cdn.example.com/pic.jpg",
        theme: resolveTheme(undefined),
        registry,
        settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      }),
    ).toEqual({
      role: "photo",
      URL: "https://cdn.example.com/pic.jpg",
      layout: "non-anchored-image",
    });
    expect(registry.componentLayouts.get("non-anchored-image")).toEqual({
      margin: { top: 25, bottom: 25 },
      columnStart: 2,
      columnSpan: 3,
    });
  });

  it("uses the image role when the option is set", () => {
    const registry = createAnfRegistry();
    expect(
      buildImageComponent({
        url: "https://cdn.example.com/pic.jpg",
        theme: resolveTheme(undefined),
        registry,
        settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
        options: { useImageComponent: true },
      }),
    ).toMatchObject({ role: "image" });
  });

  it("uses the full bleed layout when the setting is on", () => {
    const registry = createAnfRegistry();
    expect(
      buildImageComponent({
        url: "https://cdn.example.com/pic.jpg",
        theme: resolveTheme(undefined),
        registry,
        settings: {
          ...APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
          fullBleedImages: true,
        },
      }),
    ).toMatchObject({ layout: "non-anchored-full-bleed-image" });
    expect(
      registry.componentLayouts.get("non-anchored-full-bleed-image"),
    ).toEqual({
      ignoreDocumentMargin: true,
      margin: { top: 25, bottom: 25 },
    });
  });

  it("wraps captioned images in a container with a caption component", () => {
    const registry = createAnfRegistry();
    const component = buildImageComponent({
      url: "https://cdn.example.com/pic.jpg",
      caption: "A caption",
      alt: "Alt text",
      theme: resolveTheme(undefined),
      registry,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
    });
    expect(component).toEqual({
      role: "container",
      components: [
        {
          role: "photo",
          URL: "https://cdn.example.com/pic.jpg",
          layout: "non-anchored-image",
          accessibilityCaption: "Alt text",
          caption: {
            format: "html",
            text: "A caption",
            textStyle: { fontName: "AvenirNext-Italic" },
          },
        },
        {
          role: "caption",
          text: "A caption",
          format: "html",
          textStyle: {
            textAlignment: "left",
            fontName: "AvenirNext-Italic",
            fontSize: 16,
            tracking: 0,
            lineHeight: 24,
            textColor: "#4f4f4f",
          },
          layout: { margin: { bottom: 25 } },
        },
      ],
    });
  });

  it("uses anchored layouts for aligned images", () => {
    const registry = createAnfRegistry();
    expect(
      buildImageComponent({
        url: "https://cdn.example.com/pic.jpg",
        alignment: "left",
        theme: resolveTheme(undefined),
        registry,
        settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
      }),
    ).toMatchObject({ layout: "anchored-image" });
    expect(registry.componentLayouts.get("anchored-image")).toEqual({
      margin: { top: 25, bottom: 25 },
    });
  });

  it("uses the anchored caption layout for aligned captioned images", () => {
    const registry = createAnfRegistry();
    const component = buildImageComponent({
      url: "https://cdn.example.com/pic.jpg",
      caption: "A caption",
      alignment: "right",
      theme: resolveTheme(undefined),
      registry,
      settings: APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
    });
    const media = (component.components as Record<string, unknown>[])[0];
    expect(media).toMatchObject({ layout: "anchored-image-with-caption" });
    expect(
      registry.componentLayouts.get("anchored-image-with-caption"),
    ).toEqual({ margin: { top: 25, bottom: 10 } });
  });

  it("bundles the image URL when remote images are disabled", () => {
    const registry = createAnfRegistry();
    expect(
      buildImageComponent({
        url: "https://cdn.example.com/pic.jpg",
        theme: resolveTheme(undefined),
        registry,
        settings: {
          ...APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS,
          useRemoteImages: false,
        },
      }),
    ).toMatchObject({ URL: "bundle://pic.jpg" });
  });
});
