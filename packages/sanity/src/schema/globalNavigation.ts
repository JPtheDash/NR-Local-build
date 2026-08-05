import { defineArrayMember, defineField, defineType } from "sanity";

export const globalNavigation = defineType({
  type: "object",
  name: "globalNavigation",
  title: "Global Navigation",
  groups: [
    { name: "navigation", title: "Navigation", default: true },
    { name: "utility", title: "Utility" },
  ],
  fields: [
    defineField({
      type: "array",
      name: "topLinks",
      title: "Top Links",
      description: "For: Latest, Newsletters, The Corner",
      group: "utility",
      of: [defineArrayMember({ type: "navTextLink", title: "Top Link" })],
    }),
    defineField({
      type: "array",
      name: "collapsedCategories",
      title: "Collapsed Categories",
      description:
        "L1 topics shown in the collapsed primary navigation row. Each dropdown lists the L1 topic and its L2 child topics.",
      group: "navigation",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "topic" }],
          options: {
            filter: "!defined(parent)",
          },
        }),
      ],
    }),
    defineField({
      type: "expandedMenu",
      name: "expandedMenu",
      title: "Expanded Menu",
      group: "navigation",
    }),
    defineField({
      type: "array",
      name: "promoLinks",
      title: "Header Promo Links",
      description: "For: Donate, Subscribe, and other header CTAs",
      group: "utility",
      of: [defineArrayMember({ type: "navPromoLink" })],
    }),
  ],
  preview: {
    select: {
      collapsedCategories: "collapsedCategories",
      columns: "expandedMenu.columns",
    },
    prepare({
      collapsedCategories,
      columns,
    }: {
      collapsedCategories?: readonly unknown[];
      columns?: readonly unknown[];
    }) {
      const categoryCount = collapsedCategories?.length ?? 0;
      const columnCount = columns?.length ?? 0;

      return {
        title: "Global Navigation",
        subtitle: `${categoryCount} categories · ${columnCount} columns`,
      };
    },
  },
});
