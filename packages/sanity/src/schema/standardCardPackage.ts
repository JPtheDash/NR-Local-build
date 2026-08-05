import { defineArrayMember, defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const standardCardPackage = defineType({
  type: "object",
  name: "standardCardPackage",
  title: "Standard Card Package",
  preview: contentPackagePreviewConfig("Standard Card"),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "sectionHeader",
      title: "Section Header",
    }),
    defineField({
      type: "reference",
      name: "featuredItem",
      title: "Featured Item",
      to: [{ type: "article" }],
    }),
    defineField({
      type: "array",
      name: "secondaryItems",
      title: "Secondary Items",
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }] })],
      validation: (Rule) => Rule.max(4),
    }),
    defineField({
      type: "array",
      name: "filters",
      title: "Filters",
      of: [defineArrayMember({ type: "reference", to: [{ type: "topic" }] })],
    }),
  ],
});
