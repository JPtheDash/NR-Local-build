import { defineArrayMember, defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

type TopicPackageVariant = "default" | "quote-led";

type TopicPackageParent = Readonly<{
  variant?: TopicPackageVariant;
}>;

type AdditionalContentValue = Readonly<{
  promotedArticles?: readonly unknown[] | null;
}>;

function isQuoteLedVariant(parent: unknown): boolean {
  return (parent as TopicPackageParent | undefined)?.variant === "quote-led";
}

function validateQuoteLedAdditionalContent(value: unknown): true | string {
  if (typeof value !== "object" || value == null) {
    return "Additional content is required for the quote-led layout";
  }

  const count = (value as AdditionalContentValue).promotedArticles?.length ?? 0;
  if (count < 2) {
    return "Add at least 2 promoted articles for the quote-led layout";
  }
  if (count > 4) {
    return "Add at most 4 promoted articles";
  }

  return true;
}

export const topicPackage = defineType({
  type: "object",
  name: "topicPackage",
  title: "Topic Package",
  preview: contentPackagePreviewConfig("Topic Package"),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "variant",
      title: "Layout Variant",
      options: {
        list: [
          { title: "Default", value: "default" },
          { title: "Quote-led", value: "quote-led" },
        ],
      },
      initialValue: "default",
    }),
    defineField({
      type: "string",
      name: "sectionHeader",
      title: "Section Header",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      type: "mainContent",
      name: "mainContent",
      title: "Main Content",
      hidden: ({ parent }) => isQuoteLedVariant(parent),
      validation: (Rule) =>
        Rule.custom((value, context) => {
          if (isQuoteLedVariant(context.parent)) {
            return true;
          }
          return value
            ? true
            : "Main content is required for the default layout";
        }),
    }),
    defineField({
      type: "additionalContent",
      name: "additionalContent",
      title: "Additional Content",
      hidden: ({ parent }) => !isQuoteLedVariant(parent),
      validation: (Rule) =>
        Rule.custom((value, context) => {
          if (!isQuoteLedVariant(context.parent)) {
            return true;
          }
          return validateQuoteLedAdditionalContent(value);
        }),
    }),
    defineField({
      type: "reference",
      name: "videoArticle",
      title: "Video Card",
      to: [{ type: "article" }],
      options: {
        filter:
          'articleType == "video" && featuredVideo.orientation == "vertical"',
      },
      validation: (e) => e.required(),
    }),
    defineField({
      type: "quoteCard",
      name: "quoteCard",
      title: "Quote Card",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "reference",
      name: "newsletter",
      title: "Newsletter",
      to: [{ type: "newsletter" }],
      validation: (e) => e.required(),
    }),
    defineField({
      type: "array",
      name: "relatedStories",
      title: "Related Stories",
      hidden: ({ parent }) => isQuoteLedVariant(parent),
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }] })],
    }),
  ],
});
