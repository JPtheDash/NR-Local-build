import { SparklesIcon } from "@sanity/icons/Sparkles";
import { defineField, defineType } from "sanity";

import { internalLabelField } from "./internalLabel";

export const feedPage = defineType({
  type: "document",
  name: "feedPage",
  title: "My Feed Page",
  icon: SparklesIcon,
  preview: {
    select: { internalLabel: "internalLabel" },
    prepare({ internalLabel }) {
      return { title: internalLabel ?? "My Feed Page" };
    },
  },
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "title",
      title: "Page Title",
      description:
        "Supports {{greeting}} (time-of-day greeting) and {{firstName}} (signed-in user's first name) placeholders.",
      initialValue: "{{greeting}}, {{firstName}}",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "text",
      name: "subtitle",
      title: "Page Subtitle",
      rows: 3,
    }),
    defineField({
      type: "string",
      name: "storiesHeading",
      title: "Stories Section Heading",
      initialValue: "Stories",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "recommendedTopicsHeading",
      title: "Recommended Topics Heading",
      initialValue: "Recommended Topics",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "recommendedAuthorsHeading",
      title: "Recommended Authors Heading",
      initialValue: "Recommended Authors",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "recommendedTagsHeading",
      title: "Recommended Tags Heading",
      initialValue: "Recommended Tags",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "seoMetadata",
      name: "seoMetadata",
      title: "SEO Metadata",
    }),
  ],
});
