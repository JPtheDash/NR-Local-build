import { defineArrayMember, defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const topicListContentPackage = defineType({
  type: "object",
  name: "topicListContentPackage",
  title: "Topic List Content Package",
  preview: contentPackagePreviewConfig("Topic List"),
  fields: [
    internalLabelField,
    defineField({
      type: "array",
      name: "topics",
      title: "Topics",
      validation: (e) => e.required(),
      of: [defineArrayMember({ type: "reference", to: [{ type: "topic" }] })],
    }),
  ],
});
