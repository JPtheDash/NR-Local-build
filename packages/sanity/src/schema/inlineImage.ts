import { ImageIcon } from "@sanity/icons/Image";
import { defineField, defineType } from "sanity";

export const inlineImage = defineType({
  type: "object",
  name: "inlineImage",
  title: "Image",
  icon: ImageIcon,
  fields: [
    defineField({
      type: "image",
      name: "image",
      title: "Image",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "alt",
      title: "Alt text",
      validation: (rule) => rule.required(),
    }),
    defineField({ type: "string", name: "caption", title: "Caption" }),
  ],
  preview: {
    select: { caption: "caption", media: "image" },
    prepare: ({ caption, media }) => ({
      title: (typeof caption === "string" && caption) || "Image",
      media,
    }),
  },
});
