import { defineField, defineType } from "sanity";

export const navPromoLink = defineType({
  type: "object",
  name: "navPromoLink",
  title: "Nav Promo Link",
  fields: [
    defineField({ type: "string", name: "label", title: "Label" }),
    defineField({ type: "string", name: "href", title: "href" }),
    defineField({
      type: "string",
      name: "role",
      title: "Role",
      options: {
        list: [
          { title: "Subscribe", value: "subscribe" },
          { title: "Donate", value: "donate" },
          { title: "Link", value: "link" },
        ],
      },
    }),
    defineField({
      type: "string",
      name: "buttonVariant",
      title: "Button Variant",
      options: {
        list: [
          { title: "Primary", value: "primary" },
          { title: "Secondary", value: "secondary" },
          { title: "Tertiary", value: "tertiary" },
        ],
      },
    }),
    defineField({
      type: "string",
      name: "buttonSize",
      title: "Button Size",
      options: {
        list: [
          { title: "Small", value: "sm" },
          { title: "Medium", value: "md" },
          { title: "Large", value: "lg" },
        ],
      },
    }),
  ],
  preview: {
    select: {
      title: "label",
      subtitle: "role",
    },
  },
});
