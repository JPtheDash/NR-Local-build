import type { AppleNewsThemeValues } from "../../theme-types";
import type { AnfComponent } from "../anf-types";
import type {
  AppleNewsExportOptions,
  AppleNewsExportSettings,
} from "../input-types";
import { getLayoutColumns } from "../layout";
import type { AnfRegistry } from "../registry";
import { maybeBundle, registerComponentLayout } from "../registry";
import { escapeHtml } from "../rich-text";
import { buildCaptionTextStyle } from "../text-styles";

const registerImageLayout = ({
  anchored,
  hasCaption,
  theme,
  registry,
  settings,
}: {
  anchored: boolean;
  hasCaption: boolean;
  theme: AppleNewsThemeValues;
  registry: AnfRegistry;
  settings: AppleNewsExportSettings;
}): string => {
  if (anchored) {
    return hasCaption
      ? registerComponentLayout(registry, "anchored-image-with-caption", {
          margin: { top: 25, bottom: 10 },
        })
      : registerComponentLayout(registry, "anchored-image", {
          margin: { top: 25, bottom: 25 },
        });
  }
  if (settings.fullBleedImages) {
    return registerComponentLayout(registry, "non-anchored-full-bleed-image", {
      ignoreDocumentMargin: true,
      margin: { top: 25, bottom: 25 },
    });
  }
  return registerComponentLayout(registry, "non-anchored-image", {
    margin: { top: 25, bottom: 25 },
    columnStart: 2,
    columnSpan: getLayoutColumns(theme) - 4,
  });
};

const buildCaptionComponent = ({
  caption,
  theme,
  settings,
}: {
  caption: string;
  theme: AppleNewsThemeValues;
  settings: AppleNewsExportSettings;
}): AnfComponent => ({
  role: "caption",
  text: escapeHtml(caption),
  format: "html",
  textStyle: buildCaptionTextStyle(theme),
  layout: {
    ...(settings.fullBleedImages ? { ignoreDocumentMargin: true } : {}),
    margin: { bottom: theme.caption_margin_bottom },
  },
});

export const buildImageComponent = ({
  url,
  caption,
  alt,
  alignment,
  theme,
  registry,
  settings,
  options,
}: {
  url: string;
  caption?: string;
  alt?: string;
  alignment?: "left" | "right";
  theme: AppleNewsThemeValues;
  registry: AnfRegistry;
  settings: AppleNewsExportSettings;
  options?: AppleNewsExportOptions;
}): AnfComponent => {
  const anchored = alignment !== undefined;
  const media: AnfComponent = {
    role: options?.useImageComponent === true ? "image" : "photo",
    URL: maybeBundle(url, registry, settings),
    layout: registerImageLayout({
      anchored,
      hasCaption: caption !== undefined && caption !== "",
      theme,
      registry,
      settings,
    }),
    ...(alt === undefined || alt === "" ? {} : { accessibilityCaption: alt }),
    ...(caption === undefined || caption === ""
      ? {}
      : {
          caption: {
            format: "html",
            text: escapeHtml(caption),
            textStyle: { fontName: theme.caption_font },
          },
        }),
  };
  if (caption === undefined || caption === "") {
    return media;
  }
  return {
    role: "container",
    components: [media, buildCaptionComponent({ caption, theme, settings })],
    ...(settings.fullBleedImages
      ? { layout: { ignoreDocumentMargin: true } }
      : {}),
  };
};
