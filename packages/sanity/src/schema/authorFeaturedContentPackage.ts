import { defineArrayMember, defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const authorFeaturedContentPackage = defineType({
  type: "object",
  name: "authorFeaturedContentPackage",
  title: "Author Featured Package",
  description:
    "Hero article with four secondary cards. Empty slots fill with the author's most recent articles.",
  preview: contentPackagePreviewConfig("Author Featured"),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "sectionHeader",
      title: "Section Header",
      initialValue: "Featured",
    }),
    defineField({
      type: "reference",
      name: "featuredItem",
      title: "Featured Item",
      description: "Defaults to the author's most recent article.",
      to: [{ type: "article" }],
    }),
    defineField({
      type: "array",
      name: "secondaryItems",
      title: "Secondary Items",
      description:
        "Up to 4 articles. Remaining slots fill with the author's next most recent articles.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }] })],
      validation: (rule) => rule.max(4).unique(),
    }),
  ],
});
