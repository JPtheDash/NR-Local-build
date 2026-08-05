import { defineArrayMember, defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const fastSlowContentPackage = defineType({
  type: "object",
  name: "fastSlowContentPackage",
  title: "Fast & Slow Content Package",
  preview: contentPackagePreviewConfig("Fast & Slow"),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "sectionLabel",
      title: "Section Label",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      type: "fastSlowContentPackageColumn",
      name: "secondaryslot",
      title: "Secondary Slot",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      type: "fastSlowContentPackageColumn",
      name: "tertiarySlot",
      title: "Tertiary Slot",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      type: "reference",
      name: "cornerSection",
      title: "Corner Section",
      to: [{ type: "section" }],
      options: {
        disableNew: true,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      type: "array",
      name: "recommendedArticles",
      title: "Recommended Articles",
      validation: (e) => e.required().min(3).max(3),
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }] })],
    }),
  ],
});
