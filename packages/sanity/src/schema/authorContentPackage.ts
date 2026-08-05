import { defineArrayMember, defineField, defineType } from "sanity";

import {
  featuredAuthorFilter,
  validateFeaturedAuthor,
} from "../lib/author-content-package";
import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const authorContentPackage = defineType({
  type: "object",
  name: "authorContentPackage",
  title: "Author Content Package",
  description:
    "Carousel of curated authors, each with their latest articles and podcast.",
  preview: contentPackagePreviewConfig("Author Package"),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "sectionLabel",
      title: "Section Label",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "array",
      name: "featuredAuthors",
      title: "Featured Authors",
      description:
        "Authors shown in the carousel, in order. Leave empty to show the authors listing instead.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "person" }] })],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      type: "reference",
      name: "featuredAuthor",
      title: "Featured Author",
      description:
        "Centered and emphasized when the carousel first loads. Defaults to the first author.",
      to: [{ type: "person" }],
      options: { filter: featuredAuthorFilter },
      validation: (rule) =>
        rule.custom((value, context) =>
          validateFeaturedAuthor(value, context.parent),
        ),
    }),
  ],
});
