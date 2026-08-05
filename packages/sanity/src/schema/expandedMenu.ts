import { defineArrayMember, defineField, defineType } from "sanity";

export const expandedMenu = defineType({
  type: "object",
  name: "expandedMenu",
  title: "Expanded Menu",
  fields: [
    defineField({
      type: "array",
      name: "columns",
      title: "Columns",
      description: "Up to 4 columns.",
      of: [defineArrayMember({ type: "navColumn" })],
      validation: (rule) => rule.max(4),
    }),
  ],
  preview: {
    select: {
      columns: "columns",
    },
    prepare({ columns }: { columns?: readonly unknown[] }) {
      const columnCount = columns?.length ?? 0;

      return {
        title: "Expanded Menu",
        subtitle: columnCount === 1 ? "1 column" : `${columnCount} columns`,
      };
    },
  },
});
