import { defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const highDensityContentPackage = defineType({
  type: "object",
  name: "highDensityContentPackage",
  title: "High Density Content Package",
  preview: contentPackagePreviewConfig("High Density"),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "sectionLabel",
      title: "Section Label",
    }),
    defineField({
      type: "highDensityContentPackageSlot",
      name: "tertiarySlot",
      title: "First Column",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      type: "highDensityContentPackageSlot",
      name: "primarySlot",
      title: "Second Column",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      type: "highDensityContentPackageSlot",
      name: "secondarySlot",
      title: "Third Column",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      type: "highDensityContentPackageSlot",
      name: "quaternarySlot",
      title: "Fourth Column",
      validation: (Rule) => Rule.required(),
    }),
  ],
});
