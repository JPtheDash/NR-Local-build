import { defineArrayMember, defineField, defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const featuredHeroContentPackage = defineType({
  type: "object",
  name: "featuredHeroContentPackage",
  title: "Featured Hero Content Package",
  options: {
    collapsible: true,
    collapsed: true,
  },
  preview: contentPackagePreviewConfig("Featured Hero"),
  fields: [
    internalLabelField,
    defineField({ type: "string", name: "title", title: "Title" }),
    defineField({
      type: "reference",
      name: "featuredItem",
      title: "Featured Item",
      description: "Article / Video / Podcast Episode",
      to: [{ type: "article" }],
    }),
    defineField({
      type: "heroImage",
      name: "heroImageOverride",
      title: "Hero Image Override",
      description: "Only for Video/Podcast",
    }),
    defineField({
      type: "array",
      name: "secondaryArticles",
      title: "Secondary Articles",
      description: "Ordered center cards",
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }] })],
    }),
    defineField({
      type: "array",
      name: "secondaryArticleFilters",
      title: "Secondary Article Filters",
      of: [defineArrayMember({ type: "reference", to: [{ type: "topic" }] })],
    }),
    defineField({
      type: "array",
      name: "recommendedArticles",
      title: "Recommended Articles",
      description: "Ordered array of manually curated articles",
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }] })],
    }),
    defineField({
      type: "navTextLink",
      name: "myFeedUrl",
      title: "My Feed URL",
      description: "Internal page or external URL",
    }),
    defineField({
      type: "subscriptionCtaBlock",
      name: "subscriptionCta",
      title: "Subscription CTA",
    }),
  ],
});
