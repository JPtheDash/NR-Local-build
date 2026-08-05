import { ImagesIcon } from "@sanity/icons/Images";
import { defineArrayMember, defineField, defineType } from "sanity";

const IMAGE_GALLERY_VARIANTS = [
  { title: "Inline Gallery", value: "inline" },
  { title: "Breaker Gallery", value: "breaker" },
] as const;

export const imageGalleryItem = defineType({
  type: "object",
  name: "imageGalleryItem",
  title: "Gallery Image",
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
    defineField({
      type: "string",
      name: "byline",
      title: "Byline",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "text",
      name: "caption",
      title: "Caption",
      rows: 2,
    }),
  ],
  preview: {
    select: { media: "image", byline: "byline", caption: "caption" },
    prepare: ({ media, byline, caption }) => {
      let title = "Gallery Image";
      if (typeof caption === "string" && caption.trim().length > 0) {
        title = caption;
      } else if (typeof byline === "string" && byline.trim().length > 0) {
        title = byline;
      }

      return {
        title,
        subtitle: typeof byline === "string" ? byline : undefined,
        media,
      };
    },
  },
});

export const imageGallery = defineType({
  type: "object",
  name: "imageGallery",
  title: "Image Gallery",
  icon: ImagesIcon,
  fields: [
    defineField({
      type: "string",
      name: "variant",
      title: "Gallery Variant",
      options: {
        list: [...IMAGE_GALLERY_VARIANTS],
        layout: "radio",
      },
      initialValue: "inline",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "title",
      title: "Title",
    }),
    defineField({
      type: "array",
      name: "images",
      title: "Images",
      of: [defineArrayMember({ type: "imageGalleryItem" })],
      validation: (rule) =>
        rule.required().min(2).error("Add at least two images to the gallery"),
    }),
  ],
  preview: {
    select: {
      title: "title",
      variant: "variant",
      media: "images.0.image",
    },
    prepare: ({ title, variant, media }) => ({
      title:
        typeof title === "string" && title.trim().length > 0
          ? title
          : "Image Gallery",
      subtitle: variant === "breaker" ? "Breaker" : "Inline",
      media,
    }),
  },
});
