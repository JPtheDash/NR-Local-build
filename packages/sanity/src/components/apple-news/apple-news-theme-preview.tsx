import { ImageIcon } from "@sanity/icons/Image";
import { Box, Card, Flex, Stack, Switch, Text } from "@sanity/ui";
import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import type { SanityDocument } from "sanity";

import { resolveTheme } from "../../lib/apple-news/theme";
import type { AppleNewsThemeValues } from "../../lib/apple-news/theme-types";
import { buildThemeValuesFromDocument } from "./theme-document-values";

type ResolvedFont = {
  family: string;
  weight: number;
  style: "normal" | "italic";
};

// Order matters: compound names (DemiBold, UltraLight) must match before
// their substrings (Bold, Light).
const FONT_WEIGHT_KEYWORDS: [string, number][] = [
  ["UltraLight", 200],
  ["Thin", 100],
  ["Light", 300],
  ["Book", 400],
  ["Roman", 400],
  ["Regular", 400],
  ["Medium", 500],
  ["DemiBold", 600],
  ["SemiBold", 600],
  ["ExtraBold", 800],
  ["Heavy", 800],
  ["Black", 900],
  ["Bold", 700],
];

// Approximates an Apple font name ("AvenirNext-Bold") as CSS font properties
// ({family: "Avenir Next", weight: 700}). Editors see a rough equivalent;
// exact rendering happens only on Apple devices.
const resolveFontName = (fontName: string): ResolvedFont => {
  const [familySegment = fontName] = fontName.split("-");
  const family = familySegment.replaceAll(/([a-z])([A-Z])/g, "$1 $2");
  const weight =
    FONT_WEIGHT_KEYWORDS.find(([keyword]) => fontName.includes(keyword))?.[1] ??
    400;
  const style =
    fontName.includes("Italic") || fontName.includes("Oblique")
      ? "italic"
      : "normal";
  return { family, weight, style };
};

const pickColor = (dark: boolean, light: string, darkValue: string): string =>
  dark && darkValue !== "" ? darkValue : light;

const borderCss = (width: number, style: string, color: string): string =>
  style === "none" ? "none" : `${width}px ${style} ${color}`;

type TextSpec = {
  font: string;
  size: number;
  lineHeight: number;
  tracking: number;
  color: string;
};

const textStyle = (spec: TextSpec): CSSProperties => {
  const font = resolveFontName(spec.font);
  return {
    margin: 0,
    fontFamily: `"${font.family}", sans-serif`,
    fontWeight: font.weight,
    fontStyle: font.style,
    fontSize: `${spec.size}px`,
    lineHeight: `${spec.lineHeight}px`,
    letterSpacing: `${spec.tracking / 100}em`,
    color: spec.color,
  };
};

const SAMPLE_PARAGRAPH_ONE =
  "Legislators gathered on the steps of the capitol this morning to announce a sweeping package of reforms aimed at modernizing the state's aging infrastructure. The proposal, years in the making, drew immediate reactions from advocates and critics alike.";
const SAMPLE_PARAGRAPH_TWO =
  "Supporters argue the plan would create thousands of jobs and shore up bridges, water systems, and transit lines that have been neglected for decades. Opponents question how the state intends to pay for it without raising taxes.";
const SAMPLE_PARAGRAPH_THREE =
  "A final vote is expected before the end of the session. Until then, both sides are mounting public campaigns to sway the handful of members who remain undecided.";

type SampleArticleProps = Readonly<{
  theme: AppleNewsThemeValues;
  dark: boolean;
}>;

const SampleArticle = ({ theme, dark }: SampleArticleProps) => {
  const bodyColor = pickColor(dark, theme.body_color, theme.body_color_dark);
  const bodyStyle = textStyle({
    font: theme.body_font,
    size: theme.body_size,
    lineHeight: theme.body_line_height,
    tracking: theme.body_tracking,
    color: bodyColor,
  });
  const dropcapFont = resolveFontName(theme.dropcap_font);
  const dropcapBackground = pickColor(
    dark,
    theme.dropcap_background_color,
    theme.dropcap_background_color_dark,
  );
  return (
    <div
      style={{
        background: pickColor(
          dark,
          theme.body_background_color,
          theme.body_background_color_dark,
        ),
        padding: 32,
        borderRadius: 4,
        textAlign: theme.body_orientation,
      }}
    >
      <p
        style={{
          ...textStyle({
            font: theme.slug_font,
            size: theme.slug_size,
            lineHeight: theme.slug_line_height,
            tracking: theme.slug_tracking,
            color: pickColor(dark, theme.slug_color, theme.slug_color_dark),
          }),
          marginBottom: 8,
        }}
      >
        POLITICS
      </p>
      <h1
        style={{
          ...textStyle({
            font: theme.header1_font,
            size: theme.header1_size,
            lineHeight: theme.header1_line_height,
            tracking: theme.header1_tracking,
            color: pickColor(
              dark,
              theme.header1_color,
              theme.header1_color_dark,
            ),
          }),
          marginBottom: 12,
        }}
      >
        Sweeping Infrastructure Package Heads to a Final Vote
      </h1>
      <p
        style={{
          ...textStyle({
            font: theme.byline_font,
            size: theme.byline_size,
            lineHeight: theme.byline_line_height,
            tracking: theme.byline_tracking,
            color: pickColor(dark, theme.byline_color, theme.byline_color_dark),
          }),
          marginBottom: 24,
        }}
      >
        By Jane Smith | June 30, 2026 | 9:00 AM
      </p>
      <p style={{ ...bodyStyle, marginBottom: 16 }}>
        {theme.initial_dropcap === "yes" ? (
          <span
            style={{
              float: "left",
              fontFamily: `"${dropcapFont.family}", sans-serif`,
              fontWeight: dropcapFont.weight,
              fontStyle: dropcapFont.style,
              fontSize: theme.body_line_height * theme.dropcap_number_of_lines,
              lineHeight: 0.85,
              padding: theme.dropcap_padding,
              marginRight: 8,
              color: pickColor(
                dark,
                theme.dropcap_color,
                theme.dropcap_color_dark,
              ),
              background:
                dropcapBackground === "" ? "transparent" : dropcapBackground,
            }}
          >
            {SAMPLE_PARAGRAPH_ONE.charAt(0)}
          </span>
        ) : null}
        {theme.initial_dropcap === "yes"
          ? SAMPLE_PARAGRAPH_ONE.slice(1)
          : SAMPLE_PARAGRAPH_ONE}
      </p>
      <h2
        style={{
          ...textStyle({
            font: theme.header2_font,
            size: theme.header2_size,
            lineHeight: theme.header2_line_height,
            tracking: theme.header2_tracking,
            color: pickColor(
              dark,
              theme.header2_color,
              theme.header2_color_dark,
            ),
          }),
          clear: "both",
          marginTop: 24,
          marginBottom: 12,
        }}
      >
        What the Plan Includes
      </h2>
      <p style={{ ...bodyStyle, marginBottom: 16 }}>{SAMPLE_PARAGRAPH_TWO}</p>
      <blockquote
        style={{
          ...textStyle({
            font: theme.blockquote_font,
            size: theme.blockquote_size,
            lineHeight: theme.blockquote_line_height,
            tracking: theme.blockquote_tracking,
            color: pickColor(
              dark,
              theme.blockquote_color,
              theme.blockquote_color_dark,
            ),
          }),
          borderLeft: borderCss(
            theme.blockquote_border_width,
            theme.blockquote_border_style,
            pickColor(
              dark,
              theme.blockquote_border_color,
              theme.blockquote_border_color_dark,
            ),
          ),
          background: pickColor(
            dark,
            theme.blockquote_background_color,
            theme.blockquote_background_color_dark,
          ),
          padding: 16,
          marginBottom: 16,
          marginLeft: 0,
          marginRight: 0,
        }}
      >
        We cannot keep patching hundred-year-old pipes and calling it progress.
        This is the moment to rebuild.
      </blockquote>
      <div
        style={{
          ...textStyle({
            font: theme.pullquote_font,
            size: theme.pullquote_size,
            lineHeight: theme.pullquote_line_height,
            tracking: theme.pullquote_tracking,
            color: pickColor(
              dark,
              theme.pullquote_color,
              theme.pullquote_color_dark,
            ),
          }),
          borderTop: borderCss(
            theme.pullquote_border_width,
            theme.pullquote_border_style,
            pickColor(
              dark,
              theme.pullquote_border_color,
              theme.pullquote_border_color_dark,
            ),
          ),
          borderBottom: borderCss(
            theme.pullquote_border_width,
            theme.pullquote_border_style,
            pickColor(
              dark,
              theme.pullquote_border_color,
              theme.pullquote_border_color_dark,
            ),
          ),
          textTransform:
            theme.pullquote_transform === "uppercase" ? "uppercase" : "none",
          textAlign: "center",
          padding: "16px 0",
          marginBottom: 16,
        }}
      >
        Thousands of jobs, decades overdue
      </div>
      <p style={{ ...bodyStyle, marginBottom: 16 }}>{SAMPLE_PARAGRAPH_THREE}</p>
      <div
        style={{
          height: 180,
          marginBottom: 8,
          borderRadius: 2,
          background: dark
            ? "rgba(255, 255, 255, 0.12)"
            : "rgba(0, 0, 0, 0.08)",
          color: dark ? "rgba(255, 255, 255, 0.5)" : "rgba(0, 0, 0, 0.4)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 40,
        }}
      >
        <ImageIcon />
      </div>
      <p
        style={textStyle({
          font: theme.caption_font,
          size: theme.caption_size,
          lineHeight: theme.caption_line_height,
          tracking: theme.caption_tracking,
          color: pickColor(dark, theme.caption_color, theme.caption_color_dark),
        })}
      >
        The capitol building at dawn. Photo: Alex Rivera
      </p>
    </div>
  );
};

type AppleNewsThemePreviewProps = Readonly<{
  document: {
    displayed: Partial<SanityDocument>;
  };
}>;

export const AppleNewsThemePreview = ({
  document,
}: AppleNewsThemePreviewProps) => {
  const [dark, setDark] = useState(false);
  const theme = useMemo(
    () => resolveTheme(buildThemeValuesFromDocument(document.displayed)),
    [document.displayed],
  );

  return (
    <Box padding={4}>
      <Stack space={4}>
        <Flex align="center" justify="space-between">
          <Text weight="semibold">Theme Preview</Text>
          <Flex as="label" align="center" gap={2}>
            <Switch
              checked={dark}
              onChange={(event) => setDark(event.currentTarget.checked)}
            />
            <Text size={1}>Dark mode</Text>
          </Flex>
        </Flex>
        <Card radius={2} shadow={1} overflow="hidden">
          <SampleArticle theme={theme} dark={dark} />
        </Card>
        <Text size={1} muted>
          This preview is an approximation. Fonts, spacing, and layout render
          exactly only on Apple devices.
        </Text>
      </Stack>
    </Box>
  );
};
