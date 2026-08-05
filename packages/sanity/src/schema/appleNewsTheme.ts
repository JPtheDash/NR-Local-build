import { ColorWheelIcon } from "@sanity/icons/ColorWheel";
import { defineArrayMember, defineField, defineType } from "sanity";

import { APPLE_NEWS_FONTS, WP_COMPAT_FONTS } from "../lib/apple-news/fonts";

// Field names use the WordPress plugin's exact snake_case keys so theme JSON
// import/export stays compatible with alleyinteractive/apple-news.
const HEX_COLOR_PATTERN = /^#([\dA-Fa-f]{3}|[\dA-Fa-f]{6})$/;

const YES_NO = ["yes", "no"];
const HORIZONTAL_ALIGNMENTS = ["left", "center", "right"];
const VERTICAL_ALIGNMENTS = ["top", "center", "bottom"];
const BORDER_STYLES = ["solid", "dashed", "dotted", "none"];

const titleFromKey = (key: string) =>
  key
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const collapsedFieldset = (name: string, title: string) => ({
  name,
  title,
  options: { collapsible: true, collapsed: true },
});

const colorField = (
  name: string,
  fieldset: string,
  initialValue: string,
  allowEmpty = false,
) =>
  defineField({
    type: "string",
    name,
    title: titleFromKey(name),
    fieldset,
    initialValue,
    description: allowEmpty
      ? "Hex color, e.g. #4f4f4f. Leave empty for none."
      : "Hex color, e.g. #4f4f4f.",
    validation: (rule) =>
      rule.custom((value?: string) => {
        if (value === undefined || value === "") {
          return allowEmpty || value === undefined
            ? true
            : "Enter a 3- or 6-digit hex color, e.g. #4f4f4f.";
        }
        return (
          HEX_COLOR_PATTERN.test(value) ||
          "Must be a 3- or 6-digit hex color, e.g. #4f4f4f."
        );
      }),
  });

const darkColorField = (name: string, fieldset: string) =>
  colorField(name, fieldset, "", true);

const fontField = (name: string, fieldset: string, initialValue: string) =>
  defineField({
    type: "string",
    name,
    title: titleFromKey(name),
    fieldset,
    initialValue,
    options: { list: [...APPLE_NEWS_FONTS, ...WP_COMPAT_FONTS] },
  });

const integerField = (
  name: string,
  fieldset: string,
  initialValue: number,
  range?: { min: number; max: number },
) =>
  defineField({
    type: "number",
    name,
    title: titleFromKey(name),
    fieldset,
    initialValue,
    validation: (rule) =>
      range ? rule.integer().min(range.min).max(range.max) : rule.integer(),
  });

const floatField = (name: string, fieldset: string, initialValue: number) =>
  defineField({
    type: "number",
    name,
    title: titleFromKey(name),
    fieldset,
    initialValue,
  });

const selectField = (
  name: string,
  fieldset: string,
  initialValue: string,
  options: string[],
) =>
  defineField({
    type: "string",
    name,
    title: titleFromKey(name),
    fieldset,
    initialValue,
    options: { list: options, layout: "dropdown" },
  });

const booleanField = (name: string, fieldset: string, initialValue: boolean) =>
  defineField({
    type: "boolean",
    name,
    title: titleFromKey(name),
    fieldset,
    initialValue,
  });

const formatField = (
  name: string,
  fieldset: string,
  initialValue: string,
  description: string,
) =>
  defineField({
    type: "string",
    name,
    title: titleFromKey(name),
    fieldset,
    initialValue,
    description,
  });

const headingFields = [
  { level: 1, size: 48, lineHeight: 52 },
  { level: 2, size: 32, lineHeight: 36 },
  { level: 3, size: 24, lineHeight: 28 },
  { level: 4, size: 21, lineHeight: 26 },
  { level: 5, size: 18, lineHeight: 24 },
  { level: 6, size: 16, lineHeight: 22 },
].flatMap(({ level, size, lineHeight }) => [
  fontField(`header${level}_font`, `heading${level}`, "AvenirNext-Bold"),
  colorField(`header${level}_color`, `heading${level}`, "#333333"),
  integerField(`header${level}_size`, `heading${level}`, size),
  floatField(`header${level}_line_height`, `heading${level}`, lineHeight),
  integerField(`header${level}_tracking`, `heading${level}`, 0),
  darkColorField(`header${level}_color_dark`, `heading${level}`),
]);

const recipeHeadingFields = [
  { level: 2, size: 24, lineHeight: 28 },
  { level: 3, size: 21, lineHeight: 26 },
  { level: 4, size: 18, lineHeight: 24 },
].flatMap(({ level, size, lineHeight }) => [
  fontField(`recipe_header${level}_font`, "recipe", "AvenirNext-Bold"),
  colorField(`recipe_header${level}_color`, "recipe", "#333333"),
  integerField(`recipe_header${level}_size`, "recipe", size),
  floatField(`recipe_header${level}_line_height`, "recipe", lineHeight),
  integerField(`recipe_header${level}_tracking`, "recipe", 0),
  darkColorField(`recipe_header${level}_color_dark`, "recipe"),
]);

const META_COMPONENT_OPTIONS = [
  { title: "Cover", value: "cover" },
  { title: "Title", value: "title" },
  { title: "Slug", value: "slug" },
  { title: "Combined Date and Author", value: "byline" },
  { title: "Author", value: "author" },
  { title: "Date", value: "date" },
  { title: "Intro", value: "intro" },
];

export const appleNewsTheme = defineType({
  type: "document",
  name: "appleNewsTheme",
  title: "Apple News Theme",
  icon: ColorWheelIcon,
  description:
    "Typography, color, and layout settings applied to articles published to Apple News.",
  preview: {
    select: { title: "name" },
  },
  fieldsets: [
    collapsedFieldset("layout", "Layout"),
    collapsedFieldset("slug", "Slug"),
    collapsedFieldset("body", "Body"),
    collapsedFieldset("dropcap", "Drop Cap"),
    collapsedFieldset("date", "Date"),
    collapsedFieldset("author", "Author"),
    collapsedFieldset("button", "Button"),
    collapsedFieldset("byline", "Byline"),
    collapsedFieldset("authorLinks", "Author Links"),
    collapsedFieldset("heading1", "Heading 1"),
    collapsedFieldset("heading2", "Heading 2"),
    collapsedFieldset("heading3", "Heading 3"),
    collapsedFieldset("heading4", "Heading 4"),
    collapsedFieldset("heading5", "Heading 5"),
    collapsedFieldset("heading6", "Heading 6"),
    collapsedFieldset("caption", "Caption"),
    collapsedFieldset("pullquote", "Pull Quote"),
    collapsedFieldset("blockquote", "Blockquote"),
    collapsedFieldset("table", "Table"),
    collapsedFieldset("cite", "Cite"),
    collapsedFieldset("monospaced", "Monospaced"),
    collapsedFieldset("gallery", "Gallery"),
    collapsedFieldset("aside", "Aside"),
    collapsedFieldset("recipe", "Recipe"),
    collapsedFieldset("componentOrder", "Component Order"),
    collapsedFieldset("screenshot", "Screenshot"),
    collapsedFieldset("advanced", "Advanced"),
  ],
  fields: [
    defineField({
      type: "string",
      name: "name",
      title: "Name",
      description:
        "Unique theme name shown in theme pickers (max 45 characters).",
      validation: (rule) => rule.required().max(45),
    }),
    integerField("layout_columns", "layout", 0),
    selectField("layout_columns_override", "layout", "no", YES_NO),
    integerField("layout_margin", "layout", 100),
    integerField("layout_gutter", "layout", 20),
    integerField("layout_width", "layout", 1024),
    fontField("slug_font", "slug", "AvenirNext-Medium"),
    integerField("slug_size", "slug", 20),
    floatField("slug_line_height", "slug", 26),
    integerField("slug_tracking", "slug", 0),
    colorField("slug_color", "slug", "#4f4f4f"),
    darkColorField("slug_color_dark", "slug"),
    fontField("body_font", "body", "AvenirNext-Regular"),
    integerField("body_size", "body", 18),
    floatField("body_line_height", "body", 24),
    integerField("body_tracking", "body", 0),
    colorField("body_color", "body", "#4f4f4f"),
    colorField("body_link_color", "body", "#428bca"),
    colorField("body_background_color", "body", "#fafafa"),
    selectField("body_orientation", "body", "left", HORIZONTAL_ALIGNMENTS),
    darkColorField("body_color_dark", "body"),
    darkColorField("body_link_color_dark", "body"),
    darkColorField("body_background_color_dark", "body"),
    selectField("initial_dropcap", "dropcap", "yes", YES_NO),
    integerField("dropcap_minimum", "dropcap", 100),
    selectField("dropcap_minimum_opt_out", "dropcap", "no", YES_NO),
    colorField("dropcap_background_color", "dropcap", "", true),
    colorField("dropcap_color", "dropcap", "#4f4f4f"),
    fontField("dropcap_font", "dropcap", "AvenirNext-Bold"),
    integerField("dropcap_number_of_characters", "dropcap", 1),
    integerField("dropcap_number_of_lines", "dropcap", 4, { min: 2, max: 10 }),
    integerField("dropcap_number_of_raised_lines", "dropcap", 0),
    integerField("dropcap_padding", "dropcap", 5),
    darkColorField("dropcap_background_color_dark", "dropcap"),
    darkColorField("dropcap_color_dark", "dropcap"),
    fontField("date_font", "date", "AvenirNext-Medium"),
    integerField("date_size", "date", 13),
    floatField("date_line_height", "date", 24),
    integerField("date_tracking", "date", 0),
    colorField("date_color", "date", "#7c7c7c"),
    formatField(
      "date_format",
      "date",
      "#M j, Y | g:i A#",
      "Date format string wrapped in # markers (PHP date format tokens).",
    ),
    darkColorField("date_color_dark", "date"),
    fontField("author_font", "author", "AvenirNext-Medium"),
    integerField("author_size", "author", 13),
    floatField("author_line_height", "author", 24),
    integerField("author_tracking", "author", 0),
    colorField("author_color", "author", "#7c7c7c"),
    formatField(
      "author_format",
      "author",
      "By #author#",
      "Template for the author line; #author# is replaced with the byline.",
    ),
    darkColorField("author_color_dark", "author"),
    colorField("button_background_color", "button", "#ffffff"),
    colorField("button_text_color", "button", "#000000"),
    fontField("button_font_face", "button", "HelveticaNeue-Medium"),
    integerField("button_font_size", "button", 15),
    colorField("button_border_color", "button", "#000000"),
    integerField("button_border_radius", "button", 18),
    integerField("button_border_width", "button", 1),
    selectField(
      "button_horizontal_alignment",
      "button",
      "center",
      HORIZONTAL_ALIGNMENTS,
    ),
    fontField("byline_font", "byline", "AvenirNext-Medium"),
    integerField("byline_size", "byline", 13),
    floatField("byline_line_height", "byline", 24),
    integerField("byline_tracking", "byline", 0),
    colorField("byline_color", "byline", "#7c7c7c"),
    formatField(
      "byline_format",
      "byline",
      "By #author# | #M j, Y | g:i A#",
      "Template combining author and date; #author# is replaced with the byline and #…# wraps the date format.",
    ),
    darkColorField("byline_color_dark", "byline"),
    selectField("author_links", "authorLinks", "no", YES_NO),
    colorField("author_link_color", "authorLinks", "#7c7c7c"),
    darkColorField("author_link_color_dark", "authorLinks"),
    ...headingFields,
    booleanField("cover_caption", "caption", true),
    fontField("caption_font", "caption", "AvenirNext-Italic"),
    integerField("caption_size", "caption", 16),
    floatField("caption_line_height", "caption", 24),
    integerField("caption_tracking", "caption", 0),
    colorField("caption_color", "caption", "#4f4f4f"),
    darkColorField("caption_color_dark", "caption"),
    integerField("caption_margin_bottom", "caption", 25),
    fontField("pullquote_font", "pullquote", "AvenirNext-Bold"),
    integerField("pullquote_size", "pullquote", 48),
    floatField("pullquote_line_height", "pullquote", 48),
    integerField("pullquote_tracking", "pullquote", 0),
    colorField("pullquote_color", "pullquote", "#53585f"),
    selectField("pullquote_hanging_punctuation", "pullquote", "no", YES_NO),
    selectField("pullquote_border_style", "pullquote", "solid", BORDER_STYLES),
    colorField("pullquote_border_color", "pullquote", "#53585f"),
    integerField("pullquote_border_width", "pullquote", 3),
    selectField("pullquote_transform", "pullquote", "uppercase", [
      "none",
      "uppercase",
    ]),
    darkColorField("pullquote_color_dark", "pullquote"),
    darkColorField("pullquote_border_color_dark", "pullquote"),
    fontField("blockquote_font", "blockquote", "AvenirNext-Regular"),
    integerField("blockquote_size", "blockquote", 18),
    floatField("blockquote_line_height", "blockquote", 24),
    integerField("blockquote_tracking", "blockquote", 0),
    colorField("blockquote_color", "blockquote", "#4f4f4f"),
    selectField(
      "blockquote_border_style",
      "blockquote",
      "solid",
      BORDER_STYLES,
    ),
    colorField("blockquote_border_color", "blockquote", "#4f4f4f"),
    integerField("blockquote_border_width", "blockquote", 3),
    colorField("blockquote_background_color", "blockquote", "#e1e1e1"),
    darkColorField("blockquote_color_dark", "blockquote"),
    darkColorField("blockquote_border_color_dark", "blockquote"),
    darkColorField("blockquote_background_color_dark", "blockquote"),
    colorField("table_border_color", "table", "#333333"),
    selectField("table_border_style", "table", "solid", BORDER_STYLES),
    floatField("table_border_width", "table", 1),
    colorField("table_body_background_color", "table", "#fafafa"),
    colorField("table_body_color", "table", "#4f4f4f"),
    fontField("table_body_font", "table", "AvenirNext-Regular"),
    selectField(
      "table_body_horizontal_alignment",
      "table",
      "left",
      HORIZONTAL_ALIGNMENTS,
    ),
    floatField("table_body_line_height", "table", 24),
    floatField("table_body_padding", "table", 10),
    integerField("table_body_size", "table", 17),
    integerField("table_body_tracking", "table", 0),
    selectField(
      "table_body_vertical_alignment",
      "table",
      "center",
      VERTICAL_ALIGNMENTS,
    ),
    colorField("table_header_background_color", "table", "#e1e1e1"),
    colorField("table_header_color", "table", "#4f4f4f"),
    fontField("table_header_font", "table", "AvenirNext-Regular"),
    selectField(
      "table_header_horizontal_alignment",
      "table",
      "left",
      HORIZONTAL_ALIGNMENTS,
    ),
    floatField("table_header_line_height", "table", 24),
    floatField("table_header_padding", "table", 10),
    integerField("table_header_size", "table", 17),
    integerField("table_header_tracking", "table", 0),
    selectField(
      "table_header_vertical_alignment",
      "table",
      "center",
      VERTICAL_ALIGNMENTS,
    ),
    darkColorField("table_border_color_dark", "table"),
    darkColorField("table_body_background_color_dark", "table"),
    darkColorField("table_body_color_dark", "table"),
    darkColorField("table_header_background_color_dark", "table"),
    darkColorField("table_header_color_dark", "table"),
    fontField("cite_font", "cite", "AvenirNext-Italic"),
    integerField("cite_size", "cite", 16),
    floatField("cite_line_height", "cite", 24),
    integerField("cite_tracking", "cite", 0),
    colorField("cite_color", "cite", "#4f4f4f"),
    darkColorField("cite_color_dark", "cite"),
    fontField("monospaced_font", "monospaced", "Menlo-Regular"),
    integerField("monospaced_size", "monospaced", 16),
    floatField("monospaced_line_height", "monospaced", 20),
    integerField("monospaced_tracking", "monospaced", 0),
    colorField("monospaced_color", "monospaced", "#4f4f4f"),
    darkColorField("monospaced_color_dark", "monospaced"),
    selectField("gallery_type", "gallery", "gallery", ["gallery", "mosaic"]),
    selectField("aside_alignment", "aside", "right", ["left", "right"]),
    colorField("aside_background_color", "aside", "#e1e1e1"),
    selectField("aside_border_style", "aside", "solid", BORDER_STYLES),
    colorField("aside_border_color", "aside", "#4f4f4f"),
    integerField("aside_border_width", "aside", 3),
    integerField("aside_padding", "aside", 20),
    darkColorField("aside_background_color_dark", "aside"),
    darkColorField("aside_border_color_dark", "aside"),
    colorField("recipe_background_color", "recipe", "#e1e1e1"),
    fontField("recipe_title_font", "recipe", "AvenirNext-Bold"),
    colorField("recipe_title_color", "recipe", "#333333"),
    integerField("recipe_title_size", "recipe", 32),
    floatField("recipe_title_line_height", "recipe", 36),
    integerField("recipe_title_tracking", "recipe", 0),
    fontField("recipe_body_font", "recipe", "AvenirNext-Regular"),
    integerField("recipe_body_size", "recipe", 18),
    floatField("recipe_body_line_height", "recipe", 24),
    integerField("recipe_body_tracking", "recipe", 0),
    colorField("recipe_body_color", "recipe", "#4f4f4f"),
    colorField("recipe_body_link_color", "recipe", "#428bca"),
    colorField("recipe_body_background_color", "recipe", "#e1e1e1"),
    ...recipeHeadingFields,
    fontField("recipe_details_font", "recipe", "AvenirNext-Regular"),
    integerField("recipe_details_size", "recipe", 18),
    floatField("recipe_details_line_height", "recipe", 24),
    integerField("recipe_details_tracking", "recipe", 0),
    colorField("recipe_details_color", "recipe", "#4f4f4f"),
    colorField("recipe_details_link_color", "recipe", "#428bca"),
    colorField("recipe_details_background_color", "recipe", "#e1e1e1"),
    fontField("recipe_caption_font", "recipe", "AvenirNext-Regular"),
    integerField("recipe_caption_size", "recipe", 18),
    floatField("recipe_caption_line_height", "recipe", 24),
    integerField("recipe_caption_tracking", "recipe", 0),
    colorField("recipe_caption_color", "recipe", "#4f4f4f"),
    colorField("recipe_caption_link_color", "recipe", "#428bca"),
    colorField("recipe_caption_background_color", "recipe", "#e1e1e1"),
    darkColorField("recipe_background_color_dark", "recipe"),
    darkColorField("recipe_title_color_dark", "recipe"),
    darkColorField("recipe_body_color_dark", "recipe"),
    darkColorField("recipe_body_link_color_dark", "recipe"),
    darkColorField("recipe_body_background_color_dark", "recipe"),
    darkColorField("recipe_details_color_dark", "recipe"),
    darkColorField("recipe_details_link_color_dark", "recipe"),
    darkColorField("recipe_details_background_color_dark", "recipe"),
    darkColorField("recipe_caption_color_dark", "recipe"),
    darkColorField("recipe_caption_link_color_dark", "recipe"),
    darkColorField("recipe_caption_background_color_dark", "recipe"),
    defineField({
      type: "array",
      name: "meta_component_order",
      title: "Meta Component Order",
      fieldset: "componentOrder",
      description:
        "Top-of-article components in display order. Components left out are not shown.",
      of: [defineArrayMember({ type: "string" })],
      options: { list: META_COMPONENT_OPTIONS },
      initialValue: ["cover", "slug", "title", "author", "date"],
    }),
    defineField({
      type: "string",
      name: "screenshot_url",
      title: "Screenshot URL",
      fieldset: "screenshot",
      initialValue: "",
      description: "URL of a preview image shown on the theme card.",
    }),
    defineField({
      type: "text",
      name: "json_templates",
      title: "JSON Templates",
      fieldset: "advanced",
      description:
        "Raw JSON of per-component Apple News Format spec overrides, keyed by component name.",
      validation: (rule) =>
        rule.custom((value?: string) => {
          if (!value) {
            return true;
          }
          try {
            JSON.parse(value);
            return true;
          } catch {
            return "Must be valid JSON.";
          }
        }),
    }),
  ],
});
