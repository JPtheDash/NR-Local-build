import type { AppleNewsThemeValues } from "../theme-types";
import type { AnfRegistry } from "./registry";
import { registerComponentTextStyle, registerTextStyle } from "./registry";

const DARK_CONDITIONS = {
  minSpecVersion: "1.14",
  preferredColorScheme: "dark",
} as const;

export const withDarkConditional = (
  style: Record<string, unknown>,
  darkProps: Record<string, unknown>,
): Record<string, unknown> => {
  const entries = Object.entries(darkProps).filter(
    ([, value]) => value !== undefined && value !== "",
  );
  if (entries.length === 0) {
    return style;
  }
  return {
    ...style,
    conditional: [
      { ...Object.fromEntries(entries), conditions: DARK_CONDITIONS },
    ],
  };
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

const buildBodyStyle = (theme: AppleNewsThemeValues): Record<string, unknown> =>
  withDarkConditional(
    {
      textAlignment: "left",
      fontName: theme.body_font,
      fontSize: theme.body_size,
      tracking: theme.body_tracking / 100,
      lineHeight: Math.trunc(theme.body_line_height),
      textColor: theme.body_color,
      linkStyle: { textColor: theme.body_link_color },
      paragraphSpacingBefore: 18,
      paragraphSpacingAfter: 18,
    },
    {
      ...(theme.body_color_dark === ""
        ? {}
        : { textColor: theme.body_color_dark }),
      ...(theme.body_link_color_dark === ""
        ? {}
        : { linkStyle: { textColor: theme.body_link_color_dark } }),
    },
  );

export const registerBodyTextStyle = (
  theme: AppleNewsThemeValues,
  registry: AnfRegistry,
): string =>
  registerComponentTextStyle(registry, "default-body", buildBodyStyle(theme));

const buildDropCapStyle = (
  theme: AppleNewsThemeValues,
): Record<string, unknown> => ({
  numberOfLines: clamp(theme.dropcap_number_of_lines, 2, 10),
  numberOfCharacters: theme.dropcap_number_of_characters,
  padding: theme.dropcap_padding,
  fontName: theme.dropcap_font,
  textColor: theme.dropcap_color,
  numberOfRaisedLines: theme.dropcap_number_of_raised_lines,
  ...(theme.dropcap_background_color === ""
    ? {}
    : { backgroundColor: theme.dropcap_background_color }),
});

export const registerDropcapBodyTextStyle = (
  theme: AppleNewsThemeValues,
  registry: AnfRegistry,
): string => {
  const darkDropCap = {
    ...(theme.dropcap_color_dark === ""
      ? {}
      : { textColor: theme.dropcap_color_dark }),
    ...(theme.dropcap_background_color_dark === ""
      ? {}
      : { backgroundColor: theme.dropcap_background_color_dark }),
  };
  const style = withDarkConditional(
    {
      ...buildBodyStyle(theme),
      dropCapStyle: buildDropCapStyle(theme),
    },
    Object.keys(darkDropCap).length === 0 ? {} : { dropCapStyle: darkDropCap },
  );
  return registerComponentTextStyle(registry, "dropcapBodyStyle", style);
};

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

type HeadingThemeValues = {
  fontName: string;
  fontSize: number;
  lineHeight: number;
  textColor: string;
  tracking: number;
  darkColor: string;
};

const headingThemeValues = (
  theme: AppleNewsThemeValues,
  level: HeadingLevel,
): HeadingThemeValues => ({
  fontName: theme[`header${level}_font`],
  fontSize: theme[`header${level}_size`],
  lineHeight: theme[`header${level}_line_height`],
  textColor: theme[`header${level}_color`],
  tracking: theme[`header${level}_tracking`],
  darkColor: theme[`header${level}_color_dark`],
});

const buildHeadingStyle = (
  values: HeadingThemeValues,
): Record<string, unknown> =>
  withDarkConditional(
    {
      textAlignment: "left",
      fontName: values.fontName,
      fontSize: values.fontSize,
      lineHeight: Math.trunc(values.lineHeight),
      textColor: values.textColor,
      tracking: values.tracking / 100,
    },
    values.darkColor === "" ? {} : { textColor: values.darkColor },
  );

export const registerHeadingTextStyle = (
  theme: AppleNewsThemeValues,
  registry: AnfRegistry,
  level: HeadingLevel,
): string =>
  registerComponentTextStyle(
    registry,
    `default-heading-${level}`,
    buildHeadingStyle(headingThemeValues(theme, level)),
  );

// The Title component is styled from header1_* per the WP plugin.
export const registerTitleTextStyle = (
  theme: AppleNewsThemeValues,
  registry: AnfRegistry,
): string =>
  registerComponentTextStyle(
    registry,
    "default-title",
    buildHeadingStyle(headingThemeValues(theme, 1)),
  );

type MetaTextThemeValues = {
  fontName: string;
  fontSize: number;
  lineHeight: number;
  tracking: number;
  textColor: string;
  darkColor: string;
};

const buildMetaTextStyle = (
  values: MetaTextThemeValues,
  extra: Record<string, unknown> = {},
  darkExtra: Record<string, unknown> = {},
): Record<string, unknown> =>
  withDarkConditional(
    {
      textAlignment: "left",
      fontName: values.fontName,
      fontSize: values.fontSize,
      tracking: values.tracking / 100,
      lineHeight: Math.trunc(values.lineHeight),
      textColor: values.textColor,
      ...extra,
    },
    {
      ...(values.darkColor === "" ? {} : { textColor: values.darkColor }),
      ...darkExtra,
    },
  );

export const registerBylineTextStyle = (
  theme: AppleNewsThemeValues,
  registry: AnfRegistry,
): string =>
  registerComponentTextStyle(
    registry,
    "default-byline",
    buildMetaTextStyle(
      {
        fontName: theme.byline_font,
        fontSize: theme.byline_size,
        lineHeight: theme.byline_line_height,
        tracking: theme.byline_tracking,
        textColor: theme.byline_color,
        darkColor: theme.byline_color_dark,
      },
      theme.author_links === "yes"
        ? { linkStyle: { textColor: theme.author_link_color } }
        : {},
      theme.author_links === "yes" && theme.author_link_color_dark !== ""
        ? { linkStyle: { textColor: theme.author_link_color_dark } }
        : {},
    ),
  );

export const registerAuthorTextStyle = (
  theme: AppleNewsThemeValues,
  registry: AnfRegistry,
): string =>
  registerComponentTextStyle(
    registry,
    "default-author",
    buildMetaTextStyle(
      {
        fontName: theme.author_font,
        fontSize: theme.author_size,
        lineHeight: theme.author_line_height,
        tracking: theme.author_tracking,
        textColor: theme.author_color,
        darkColor: theme.author_color_dark,
      },
      theme.author_links === "yes"
        ? { linkStyle: { textColor: theme.author_link_color } }
        : {},
      theme.author_links === "yes" && theme.author_link_color_dark !== ""
        ? { linkStyle: { textColor: theme.author_link_color_dark } }
        : {},
    ),
  );

export const registerDateTextStyle = (
  theme: AppleNewsThemeValues,
  registry: AnfRegistry,
): string =>
  registerComponentTextStyle(
    registry,
    "default-date",
    buildMetaTextStyle({
      fontName: theme.date_font,
      fontSize: theme.date_size,
      lineHeight: theme.date_line_height,
      tracking: theme.date_tracking,
      textColor: theme.date_color,
      darkColor: theme.date_color_dark,
    }),
  );

export const registerSlugTextStyle = (
  theme: AppleNewsThemeValues,
  registry: AnfRegistry,
): string =>
  registerComponentTextStyle(
    registry,
    "default-slug",
    buildMetaTextStyle({
      fontName: theme.slug_font,
      fontSize: theme.slug_size,
      lineHeight: theme.slug_line_height,
      tracking: theme.slug_tracking,
      textColor: theme.slug_color,
      darkColor: theme.slug_color_dark,
    }),
  );

export const registerIntroTextStyle = (
  theme: AppleNewsThemeValues,
  registry: AnfRegistry,
): string =>
  registerComponentTextStyle(
    registry,
    "default-intro",
    buildMetaTextStyle({
      fontName: theme.body_font,
      fontSize: theme.body_size,
      lineHeight: theme.body_line_height,
      tracking: theme.body_tracking,
      textColor: theme.body_color,
      darkColor: theme.body_color_dark,
    }),
  );

export const buildCaptionTextStyle = (
  theme: AppleNewsThemeValues,
): Record<string, unknown> =>
  buildMetaTextStyle({
    fontName: theme.caption_font,
    fontSize: theme.caption_size,
    lineHeight: theme.caption_line_height,
    tracking: theme.caption_tracking,
    textColor: theme.caption_color,
    darkColor: theme.caption_color_dark,
  });

export const registerCaptionTextStyle = (
  theme: AppleNewsThemeValues,
  registry: AnfRegistry,
): string =>
  registerComponentTextStyle(
    registry,
    "default-caption",
    buildCaptionTextStyle(theme),
  );

export const registerBlockquoteTextStyle = (
  theme: AppleNewsThemeValues,
  registry: AnfRegistry,
): string =>
  registerComponentTextStyle(
    registry,
    "default-blockquote-left",
    buildMetaTextStyle({
      fontName: theme.blockquote_font,
      fontSize: theme.blockquote_size,
      lineHeight: theme.blockquote_line_height,
      tracking: theme.blockquote_tracking,
      textColor: theme.blockquote_color,
      darkColor: theme.blockquote_color_dark,
    }),
  );

export const registerPullquoteTextStyle = (
  theme: AppleNewsThemeValues,
  registry: AnfRegistry,
): string =>
  registerComponentTextStyle(
    registry,
    "default-pullquote-left",
    buildMetaTextStyle(
      {
        fontName: theme.pullquote_font,
        fontSize: theme.pullquote_size,
        lineHeight: theme.pullquote_line_height,
        tracking: theme.pullquote_tracking,
        textColor: theme.pullquote_color,
        darkColor: theme.pullquote_color_dark,
      },
      {
        hangingPunctuation: theme.pullquote_hanging_punctuation === "yes",
        ...(theme.pullquote_transform === "none"
          ? {}
          : { textTransform: theme.pullquote_transform }),
      },
    ),
  );

// Registered globally when HTML support is on, since ANF HTML may contain these tags.
export const registerTagTextStyles = (
  theme: AppleNewsThemeValues,
  registry: AnfRegistry,
): void => {
  registerTextStyle(
    registry,
    "default-tag-cite",
    buildMetaTextStyle({
      fontName: theme.cite_font,
      fontSize: theme.cite_size,
      lineHeight: theme.cite_line_height,
      tracking: theme.cite_tracking,
      textColor: theme.cite_color,
      darkColor: theme.cite_color_dark,
    }),
  );
  const monospaced: MetaTextThemeValues = {
    fontName: theme.monospaced_font,
    fontSize: theme.monospaced_size,
    lineHeight: theme.monospaced_line_height,
    tracking: theme.monospaced_tracking,
    textColor: theme.monospaced_color,
    darkColor: theme.monospaced_color_dark,
  };
  registerTextStyle(
    registry,
    "default-tag-code",
    buildMetaTextStyle(monospaced),
  );
  registerTextStyle(
    registry,
    "default-tag-pre",
    buildMetaTextStyle(monospaced, {
      paragraphSpacingBefore: 18,
      paragraphSpacingAfter: 18,
    }),
  );
  registerTextStyle(
    registry,
    "default-tag-samp",
    buildMetaTextStyle(monospaced),
  );
};
