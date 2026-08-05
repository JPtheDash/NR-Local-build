import { defineArrayMember, defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const newsletterContentPackage = defineType({
  type: "object",
  name: "newsletterContentPackage",
  title: "Newsletter Content Package",
  description:
    "Promotes multiple newsletters. Each item references a newsletter document (image, badge, title, description, newsletterId).",
  preview: contentPackagePreviewConfig("Newsletter Package"),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "title",
      title: "Title",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "string",
      name: "link",
      title: "Link",
      description:
        'Destination of the "View All" link. Hidden on the site when empty.',
    }),
    defineField({
      type: "array",
      name: "newsletters",
      title: "Newsletters",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "newsletter" }],
        }),
      ],
      validation: (e) => e.required().min(1).unique(),
    }),
  ],
});
