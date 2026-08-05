import { defineArrayMember, defineField, defineType } from "sanity";

import {
  featuredItemsDescription,
  validateContentPackageFilters,
} from "../lib/content-package-filters";
import {
  cardListItemCount,
  highDensityContentPackageSlotTypes,
  isCardListSlotType,
  isSlotType,
  validateCardListLength,
} from "../lib/high-density-content-package-slot";

const filtersDescription =
  "If using dynamic population, you may manually select items. Any remaining slots (up to 4 total) will be filled dynamically based on the selected filters.";

export const highDensityContentPackageSlot = defineType({
  type: "object",
  name: "highDensityContentPackageSlot",
  title: "High Density Content Package Slot",
  fields: [
    defineField({
      type: "string",
      name: "slotType",
      title: "Slot Type",
      options: {
        list: [...highDensityContentPackageSlotTypes],
        layout: "dropdown",
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      type: "reference",
      name: "videoCard",
      title: "Video Card",
      to: [{ type: "article" }],
      options: {
        filter:
          'articleType == "video" && featuredVideo.orientation == "vertical"',
      },
      hidden: ({ parent }) => !isSlotType(parent, "videoCard"),
      validation: (Rule) =>
        Rule.custom((value, context) => {
          if (!isSlotType(context.parent, "videoCard")) {
            return true;
          }

          return value ? true : "Video card is required";
        }),
    }),
    defineField({
      type: "array",
      name: "standardCardList",
      title: "Standard Card List",
      description: featuredItemsDescription,
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }] })],
      hidden: ({ parent }) => !isSlotType(parent, "standardCardList"),
      validation: (Rule) =>
        Rule.max(4).custom((value, context) => {
          if (!isSlotType(context.parent, "standardCardList")) {
            return true;
          }

          return validateCardListLength(value, "Standard card list");
        }),
    }),
    defineField({
      type: "array",
      name: "smallCardList",
      title: "Small Card List",
      description: featuredItemsDescription,
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }] })],
      hidden: ({ parent }) => !isSlotType(parent, "smallCardList"),
      validation: (Rule) =>
        Rule.max(4).custom((value, context) => {
          if (!isSlotType(context.parent, "smallCardList")) {
            return true;
          }

          return validateCardListLength(value, "Small card list");
        }),
    }),
    defineField({
      type: "contentPackageFilters",
      name: "filters",
      title: "Filters",
      description: filtersDescription,
      hidden: ({ parent }) => !isCardListSlotType(parent),
      validation: (Rule) =>
        Rule.custom((value, context) =>
          validateContentPackageFilters(value, context.parent, {
            getFeaturedItemCount: cardListItemCount,
            skipWhen: (parent) => !isCardListSlotType(parent),
          }),
        ),
    }),
  ],
});
