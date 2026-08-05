import { defineArrayMember, defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const authorSocialQuote = defineType({
  type: "object",
  name: "authorSocialQuote",
  title: "Social Quote",
  preview: {
    select: { title: "quote", subtitle: "attribution" },
  },
  fields: [
    defineField({
      type: "text",
      name: "quote",
      title: "Quote",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "attribution",
      title: "Attribution",
      description: "Who said it. Defaults to the page's author when empty.",
    }),
    defineField({
      type: "reference",
      name: "article",
      title: "Related Article",
      to: [{ type: "article" }],
      validation: (rule) => rule.required(),
    }),
  ],
});

export const authorSocialQuotesContentPackage = defineType({
  type: "object",
  name: "authorSocialQuotesContentPackage",
  title: "Author Social Quotes Package",
  description:
    "Curated quote cards, each tied to a related article. Hidden when no quotes are added.",
  preview: contentPackagePreviewConfig("Author Social Quotes"),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "sectionHeader",
      title: "Section Header",
      initialValue: "From Social",
    }),
    defineField({
      type: "array",
      name: "quotes",
      title: "Quotes",
      of: [defineArrayMember({ type: "authorSocialQuote" })],
      validation: (rule) => rule.max(8),
    }),
  ],
});
