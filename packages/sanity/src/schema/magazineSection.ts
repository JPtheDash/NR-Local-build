import { ThListIcon } from "@sanity/icons/ThList";
import { defineField, defineType } from "sanity";

export const magazineSection = defineType({
  type: "document",
  name: "magazineSection",
  title: "Magazine Section",
  icon: ThListIcon,
  fields: [
    defineField({
      type: "string",
      name: "title",
      title: "Title",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "slug",
      name: "slug",
      title: "Slug",
      options: {
        source: "title",
      },
      validation: (e) => e.required(),
    }),
    defineField({ type: "text", name: "description", title: "Description" }),
  ],
});
