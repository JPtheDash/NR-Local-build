import { defineField, defineType } from "sanity";

import { AD_VARIANTS } from "../lib/ad/ad-variant";
import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const adContentPackage = defineType({
  type: "object",
  name: "adContentPackage",
  title: "Ad Content Package",
  preview: contentPackagePreviewConfig("Ad"),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "variant",
      title: "Variant",
      validation: (Rule) => Rule.required(),
      options: {
        list: [...AD_VARIANTS],
        layout: "dropdown",
      },
    }),
  ],
});
