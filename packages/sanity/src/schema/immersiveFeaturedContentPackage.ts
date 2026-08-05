import { defineArrayMember, defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const immersiveFeaturedContentPackage = defineType({
  type: "object",
  name: "immersiveFeaturedContentPackage",
  title: "Immersive Featured Content Package",
  preview: contentPackagePreviewConfig("Immersive Featured", {
    media: "backgroundImage",
  }),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "packageLabel",
      title: "Package Label",
    }),
    defineField({
      type: "text",
      name: "title",
      title: "Title",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "text",
      name: "description",
      title: "Description",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "image",
      name: "backgroundImage",
      title: "Background Image",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "array",
      name: "carouselItems",
      title: "Carousel Items",
      validation: (e) => e.required(),
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }] })],
    }),
  ],
});
