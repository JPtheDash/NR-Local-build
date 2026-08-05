import { defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const authorStoriesContentPackage = defineType({
  type: "object",
  name: "authorStoriesContentPackage",
  title: "Author Stories Package",
  description:
    "Chronological listing of the author's articles with a newsletter and ad side rail.",
  preview: contentPackagePreviewConfig("Author Stories"),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "sectionHeader",
      title: "Section Header",
      initialValue: "Stories",
    }),
    defineField({
      type: "reference",
      name: "newsletter",
      title: "Side Rail Newsletter",
      description: "Optional newsletter signup card shown beside the stories.",
      to: [{ type: "newsletter" }],
    }),
  ],
});
