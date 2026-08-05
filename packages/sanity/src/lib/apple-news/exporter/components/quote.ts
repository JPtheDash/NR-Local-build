import type { AppleNewsThemeValues } from "../../theme-types";
import type { AnfComponent, AnfTextFormat } from "../anf-types";
import { getBodyColumnSpan, getBodyOffset } from "../layout";
import type { AnfRegistry } from "../registry";
import { registerComponentLayout } from "../registry";
import { escapeHtml } from "../rich-text";
import {
  registerBlockquoteTextStyle,
  registerPullquoteTextStyle,
  withDarkConditional,
} from "../text-styles";

export const PULLQUOTE_ANCHOR_IDENTIFIER = "pullquoteAnchor";

const buildBlockquoteContainerStyle = (
  theme: AppleNewsThemeValues,
): Record<string, unknown> => {
  const hasBorder = theme.blockquote_border_style !== "none";
  const border = (color: string): Record<string, unknown> => ({
    all: {
      width: theme.blockquote_border_width,
      style: theme.blockquote_border_style,
      color,
    },
    top: false,
    bottom: false,
    right: false,
  });
  return withDarkConditional(
    {
      backgroundColor: theme.blockquote_background_color,
      ...(hasBorder ? { border: border(theme.blockquote_border_color) } : {}),
    },
    {
      ...(theme.blockquote_background_color_dark === ""
        ? {}
        : { backgroundColor: theme.blockquote_background_color_dark }),
      ...(hasBorder && theme.blockquote_border_color_dark !== ""
        ? { border: border(theme.blockquote_border_color_dark) }
        : {}),
    },
  );
};

export const buildBlockquoteComponent = ({
  text,
  format,
  theme,
  registry,
}: {
  text: string;
  format: AnfTextFormat;
  theme: AppleNewsThemeValues;
  registry: AnfRegistry;
}): AnfComponent => ({
  role: "container",
  layout: {
    columnStart: getBodyOffset(theme),
    columnSpan: getBodyColumnSpan(theme),
    margin: { top: theme.layout_gutter, bottom: theme.layout_gutter },
  },
  style: buildBlockquoteContainerStyle(theme),
  components: [
    {
      role: "quote",
      text,
      format,
      layout: registerComponentLayout(registry, "blockquote-layout", {
        contentInset: { top: true, bottom: true, left: true, right: true },
      }),
      textStyle: registerBlockquoteTextStyle(theme, registry),
    },
  ],
});

const buildPullquoteBorderStyle = (
  theme: AppleNewsThemeValues,
): Record<string, unknown> | undefined => {
  if (theme.pullquote_border_style === "none") {
    return undefined;
  }
  const border = (color: string): Record<string, unknown> => ({
    all: {
      width: theme.pullquote_border_width,
      style: theme.pullquote_border_style,
      color,
    },
    left: false,
    right: false,
  });
  return withDarkConditional(
    { border: border(theme.pullquote_border_color) },
    theme.pullquote_border_color_dark === ""
      ? {}
      : { border: border(theme.pullquote_border_color_dark) },
  );
};

export const buildPullquoteComponent = ({
  text,
  theme,
  registry,
}: {
  text: string;
  theme: AppleNewsThemeValues;
  registry: AnfRegistry;
}): AnfComponent => {
  const borderStyle = buildPullquoteBorderStyle(theme);
  return {
    role: "container",
    layout: { columnStart: 3, columnSpan: 4 },
    anchor: {
      targetComponentIdentifier: PULLQUOTE_ANCHOR_IDENTIFIER,
      originAnchorPosition: "top",
      targetAnchorPosition: "top",
      rangeStart: 0,
      rangeLength: 10,
    },
    components: [
      {
        role: "quote",
        text: escapeHtml(text),
        format: "html",
        textStyle: registerPullquoteTextStyle(theme, registry),
        layout: registerComponentLayout(registry, "pullquote-layout", {
          margin: { top: 12, bottom: 12 },
        }),
        ...(borderStyle === undefined ? {} : { style: borderStyle }),
      },
    ],
  };
};
