import { HomeIcon } from "@sanity/icons/Home";
import { defineArrayMember, defineField, defineType } from "sanity";

import { ProminentCollapsibleField } from "../components/prominent-collapsible-field";
import { internalLabelField } from "./internalLabel";

export const homePage = defineType({
  type: "document",
  name: "homePage",
  title: "Home Page",
  icon: HomeIcon,
  preview: {
    select: { internalLabel: "internalLabel" },
    prepare({ internalLabel }) {
      return { title: internalLabel ?? "Home Page" };
    },
  },
  fields: [
    internalLabelField,
    defineField({
      type: "featuredHeroContentPackage",
      name: "featuredHeroContentPackage",
      title: "Featured Hero Content Package",
      components: { field: ProminentCollapsibleField },
    }),
    defineField({
      type: "array",
      name: "contentPackages",
      title: "Content Packages",
      of: [
        defineArrayMember({ type: "immersiveFeaturedContentPackage" }),
        defineArrayMember({ type: "featured1UpContentPackage" }),
        defineArrayMember({ type: "highDensityContentPackage" }),
        defineArrayMember({ type: "highDensityTrendingContentPackage" }),
        defineArrayMember({ type: "mostPopularContentPackage" }),
        defineArrayMember({ type: "lowDensityContentPackage" }),
        defineArrayMember({ type: "authorContentPackage" }),
        defineArrayMember({ type: "fastSlowContentPackage" }),
        defineArrayMember({ type: "standardCardPackage" }),
        defineArrayMember({ type: "topicListContentPackage" }),
        defineArrayMember({ type: "stickyAdContentPackage" }),
        defineArrayMember({ type: "adContentPackage" }),
        defineArrayMember({ type: "topicPackage" }),
        defineArrayMember({ type: "videoFirstContentPackage" }),
        defineArrayMember({ type: "newsletterContentPackage" }),
      ],
    }),
  ],
});
