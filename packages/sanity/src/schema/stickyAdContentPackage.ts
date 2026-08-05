import { defineArrayMember, defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const stickyAdContentPackage = defineType({
  type: "object",
  name: "stickyAdContentPackage",
  title: "Sticky Ad Content Package",
  preview: contentPackagePreviewConfig("Sticky Ad"),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "sectionHeader",
      title: "Section Header",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "array",
      name: "filters",
      title: "Filters",
      validation: (e) => e.required(),
      of: [defineArrayMember({ type: "reference", to: [{ type: "topic" }] })],
    }),
  ],
});
