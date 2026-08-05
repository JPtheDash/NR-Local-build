import { defineArrayMember, defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import {
  featuredItemsDescription,
  validateContentPackageFilters,
} from "../lib/content-package-filters";
import {
  featuredItemCount,
  isAuthorCardsVariant,
  isImageTextCardsVariant,
  isMagazineCardsVariant,
  isMediaCardVariant,
  lowDensityContentPackageVariants,
  maxImageTextItems,
  skipLowDensityFilters,
  validateAuthorFeaturedItems,
  validateImageTextItems,
} from "../lib/low-density-content-package";
import { internalLabelField } from "./internalLabel";

const filtersDescription =
  "If using dynamic population, you may manually select items. Any remaining slots (up to 4 total) will be filled dynamically based on the selected filters.";

export const lowDensityContentPackage = defineType({
  type: "object",
  name: "lowDensityContentPackage",
  title: "Low Density Content Package",
  preview: contentPackagePreviewConfig("Low Density"),
  fields: [
    internalLabelField,
    defineField({
      name: "packageVariant",
      title: "Package Variant",
      type: "string",
      validation: (Rule) => Rule.required(),
      options: {
        list: [...lowDensityContentPackageVariants],
        layout: "dropdown",
      },
    }),
    defineField({
      type: "string",
      name: "sectionLabel",
      title: "Section Label",
    }),
    defineField({
      type: "array",
      name: "featuredArticles",
      title: "Featured Items",
      description: featuredItemsDescription,
      hidden: ({ parent }) => !isMagazineCardsVariant(parent),
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }] })],
    }),
    defineField({
      type: "array",
      name: "featuredVideoArticles",
      title: "Featured Items",
      description: featuredItemsDescription,
      hidden: ({ parent }) => !isMediaCardVariant(parent),
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "article" }],
          options: {
            filter:
              'articleType == "video" && featuredVideo.orientation == "vertical"',
          },
        }),
      ],
    }),
    defineField({
      type: "array",
      name: "featuredAuthors",
      title: "Featured Items",
      description: "Select 4 to 8 authors",
      hidden: ({ parent }) => !isAuthorCardsVariant(parent),
      of: [defineArrayMember({ type: "reference", to: [{ type: "person" }] })],
      validation: (Rule) =>
        Rule.custom((value, context) => {
          if (!isAuthorCardsVariant(context.parent)) {
            return true;
          }

          return validateAuthorFeaturedItems(value);
        }),
    }),
    defineField({
      type: "array",
      name: "imageTextItems",
      title: "Featured Items",
      description: `Add up to ${maxImageTextItems} items, each with an image and a line of text`,
      hidden: ({ parent }) => !isImageTextCardsVariant(parent),
      of: [defineArrayMember({ type: "lowDensityImageTextItem" })],
      validation: (Rule) =>
        Rule.custom((value, context) => {
          if (!isImageTextCardsVariant(context.parent)) {
            return true;
          }

          return validateImageTextItems(value);
        }),
    }),
    defineField({
      type: "contentPackageFilters",
      name: "filters",
      title: "Filters",
      description: filtersDescription,
      hidden: ({ parent }) => skipLowDensityFilters(parent),
      validation: (Rule) =>
        Rule.custom((value, context) =>
          validateContentPackageFilters(value, context.parent, {
            getFeaturedItemCount: featuredItemCount,
            skipWhen: skipLowDensityFilters,
          }),
        ),
    }),
  ],
});
