import { defineArrayMember, defineField } from "sanity";

const CHANNEL_DEFAULT_OPTIONS = [
  { title: "Channel Default", value: "" },
  { title: "True", value: "true" },
  { title: "False", value: "false" },
];

const MATURITY_RATING_OPTIONS = [
  { title: "Channel Default", value: "" },
  { title: "Kids", value: "KIDS" },
  { title: "Mature", value: "MATURE" },
  { title: "General", value: "GENERAL" },
];

const PULLQUOTE_POSITION_OPTIONS = [
  { title: "Top", value: "top" },
  { title: "Middle", value: "middle" },
  { title: "Bottom", value: "bottom" },
];

const METADATA_TYPE_OPTIONS = [
  { title: "String", value: "string" },
  { title: "Boolean", value: "boolean" },
  { title: "Number", value: "number" },
  { title: "Array", value: "array" },
];

const channelDefaultField = (
  name: string,
  title: string,
  description: string,
) =>
  defineField({
    type: "string",
    name,
    title,
    description,
    options: { list: CHANNEL_DEFAULT_OPTIONS, layout: "dropdown" },
  });

export const appleNewsField = defineField({
  type: "object",
  name: "appleNews",
  title: "Apple News",
  group: "metadata",
  options: { collapsible: true, collapsed: true },
  fieldsets: [
    {
      name: "publishState",
      title: "Publish State",
      options: { collapsible: true, collapsed: true },
    },
  ],
  fields: [
    defineField({
      type: "array",
      name: "sections",
      title: "Sections",
      description:
        "Apple News section URLs this article is assigned to. Populated by the Apple News section picker in the Studio; leave empty to use automation rules or the channel default.",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      type: "boolean",
      name: "useAutomationSections",
      title: "Assign Sections via Automation Rules",
      description:
        "When on, manual section choices are ignored and sections come from the automation rules in Apple News Settings.",
      initialValue: true,
    }),
    channelDefaultField(
      "isPreview",
      "Preview Article",
      "Publish as a preview visible only to channel members.",
    ),
    channelDefaultField(
      "isHidden",
      "Hidden Article",
      "Hide from feeds; the article is reachable only by direct link.",
    ),
    channelDefaultField(
      "isPaid",
      "Paid Article",
      "Restrict to Apple News+ subscribers.",
    ),
    channelDefaultField(
      "isSponsored",
      "Sponsored Article",
      "Mark as sponsored content.",
    ),
    defineField({
      type: "string",
      name: "maturityRating",
      title: "Maturity Rating",
      description: "Audience rating for the article on Apple News.",
      options: { list: MATURITY_RATING_OPTIONS, layout: "dropdown" },
    }),
    defineField({
      type: "string",
      name: "appleNewsSlug",
      title: "Slug",
      description:
        "Short label displayed above the headline in Apple News. Not the URL slug.",
    }),
    defineField({
      type: "text",
      name: "pullquoteText",
      title: "Pull Quote Text",
      description:
        "Optional quote inserted into the article body on Apple News.",
    }),
    defineField({
      type: "string",
      name: "pullquotePosition",
      title: "Pull Quote Position",
      description: "Where in the article body the pull quote appears.",
      options: { list: PULLQUOTE_POSITION_OPTIONS, layout: "dropdown" },
      initialValue: "middle",
    }),
    defineField({
      type: "boolean",
      name: "suppressVideoURL",
      title: "Suppress Video URL",
      description: "Do not set the article's video URL metadata on Apple News.",
    }),
    defineField({
      type: "boolean",
      name: "useImageComponent",
      title: "Use Image Component",
      description:
        "Use the Image component instead of the Photo component for images.",
    }),
    defineField({
      type: "array",
      name: "customMetadata",
      title: "Custom Metadata",
      description:
        "Additional Apple News metadata keys sent with this article.",
      of: [
        defineArrayMember({
          type: "object",
          name: "customMetadataEntry",
          title: "Custom Metadata Entry",
          fields: [
            defineField({
              type: "string",
              name: "key",
              title: "Key",
              validation: (rule) => rule.required(),
            }),
            defineField({
              type: "string",
              name: "type",
              title: "Type",
              options: { list: METADATA_TYPE_OPTIONS, layout: "dropdown" },
              initialValue: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              type: "string",
              name: "value",
              title: "Value",
            }),
          ],
          preview: {
            select: { title: "key", type: "type", value: "value" },
            prepare({ title, type, value }) {
              return {
                // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                title: title ?? "No key",
                subtitle: `${type ?? "string"}: ${value ?? ""}`,
              };
            },
          },
        }),
      ],
    }),
    defineField({
      type: "reference",
      name: "themeOverride",
      title: "Theme Override (optional)",
      description:
        "Publish this article with a specific theme instead of the active theme.",
      to: [{ type: "appleNewsTheme" }],
    }),
    defineField({
      type: "string",
      name: "articleId",
      title: "Article ID",
      fieldset: "publishState",
      readOnly: true,
    }),
    defineField({
      type: "string",
      name: "revision",
      title: "Revision",
      fieldset: "publishState",
      readOnly: true,
    }),
    defineField({
      type: "string",
      name: "shareUrl",
      title: "Share URL",
      fieldset: "publishState",
      readOnly: true,
    }),
    defineField({
      type: "datetime",
      name: "createdAt",
      title: "Created At",
      fieldset: "publishState",
      readOnly: true,
    }),
    defineField({
      type: "datetime",
      name: "modifiedAt",
      title: "Modified At",
      fieldset: "publishState",
      readOnly: true,
    }),
    defineField({
      type: "string",
      name: "checksum",
      title: "Checksum",
      fieldset: "publishState",
      readOnly: true,
    }),
    defineField({
      type: "datetime",
      name: "deletedAt",
      title: "Deleted At",
      fieldset: "publishState",
      readOnly: true,
    }),
  ],
});
