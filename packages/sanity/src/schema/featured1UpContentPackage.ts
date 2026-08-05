import { defineArrayMember, defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const featured1UpContentPackage = defineType({
  type: "object",
  name: "featured1UpContentPackage",
  title: "Featured 1-Up Content Package",
  preview: contentPackagePreviewConfig("Featured 1-Up"),
  fields: [
    internalLabelField,
    defineField({
      type: "reference",
      name: "featuredItem",
      title: "Featured Item",
      to: [{ type: "article" }],
      validation: (e) => e.required(),
    }),
    defineField({
      type: "heroImage",
      name: "overrideHeroImage",
      title: "Override Hero Image",
    }),
    defineField({
      type: "array",
      name: "relatedStoriesItems",
      title: "Related Stories Items",
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }] })],
    }),
  ],
});
