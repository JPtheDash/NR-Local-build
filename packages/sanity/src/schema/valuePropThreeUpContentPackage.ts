import { ImageIcon } from "@sanity/icons/Image";
import { ThListIcon } from "@sanity/icons/ThList";
import { defineArrayMember, defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const valuePropThreeUpItem = defineType({
  type: "object",
  name: "valuePropThreeUpItem",
  title: "Value Proposition",
  icon: ImageIcon,
  preview: {
    select: {
      title: "text",
      media: "image",
    },
  },
  fields: [
    defineField({
      type: "string",
      name: "text",
      title: "Text",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "image",
      name: "image",
      title: "Image",
      icon: ImageIcon,
      options: { hotspot: true },
      fields: [
        defineField({
          type: "string",
          name: "alt",
          title: "Alternative Text",
          validation: (rule) => rule.required(),
        }),
      ],
      validation: (rule) => rule.required(),
    }),
  ],
});

export const valuePropThreeUpContentPackage = defineType({
  type: "object",
  name: "valuePropThreeUpContentPackage",
  title: "Value Prop 3-Up Content Package",
  icon: ThListIcon,
  description:
    "Displays exactly three static value propositions. Items can be reordered.",
  preview: contentPackagePreviewConfig("Value Prop 3-Up"),
  fields: [
    internalLabelField,
    defineField({
      type: "string",
      name: "label",
      title: "Section Label",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "array",
      name: "items",
      title: "Value Propositions",
      of: [defineArrayMember({ type: "valuePropThreeUpItem" })],
      validation: (rule) =>
        rule
          .required()
          .min(3)
          .max(3)
          .error("Exactly three value propositions are required."),
    }),
  ],
});
