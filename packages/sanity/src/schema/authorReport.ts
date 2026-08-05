import { BarChartIcon } from "@sanity/icons/BarChart";
import { defineArrayMember, defineField, defineType } from "sanity";
import type { CustomValidator } from "sanity";

import { SANITY_API_VERSION } from "../lib/sanity-api-version";
import { REPORT_MODES, REPORT_ROW_SOURCES } from "../lib/reports/report-types";

// eslint-disable-next-line security/detect-unsafe-regex -- bounded alternating groups over a short input, not vulnerable to backtracking
const columnKeyPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const validateGroqFilter: CustomValidator<string | undefined> = async (
  value,
  context,
) => {
  if (!value) {
    return true;
  }
  const client = context.getClient({ apiVersion: SANITY_API_VERSION });
  try {
    await client.fetch(`count(*[_type == "article" && (${value})][0...1])`);
    return true;
  } catch {
    return "Not a valid GROQ filter";
  }
};

const validateUniqueColumnKeys: CustomValidator<unknown[] | undefined> = (
  columns,
) => {
  const keys = (columns ?? [])
    .map((column) =>
      column && typeof column === "object" && "key" in column
        ? column.key
        : undefined,
    )
    .filter((key): key is string => typeof key === "string");
  return keys.length === new Set(keys).size
    ? true
    : "Each column key must be unique";
};

export const authorReport = defineType({
  type: "document",
  name: "authorReport",
  title: "Author Report",
  icon: BarChartIcon,
  preview: {
    select: { title: "title", subtitle: "mode" },
  },
  fields: [
    defineField({
      type: "string",
      name: "title",
      title: "Title",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "rowSource",
      title: "Rows",
      description: "Which contributors appear as rows in the report.",
      options: { list: [...REPORT_ROW_SOURCES], layout: "radio" },
      initialValue: "staff",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "mode",
      title: "Mode",
      options: { list: [...REPORT_MODES], layout: "radio" },
      initialValue: "productivity",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "array",
      name: "columns",
      title: "Columns",
      description:
        "Each column counts published articles matching its filter, per author.",
      validation: (rule) =>
        rule.required().min(1).custom(validateUniqueColumnKeys),
      of: [
        defineArrayMember({
          type: "object",
          name: "column",
          title: "Column",
          preview: {
            select: { title: "title", subtitle: "filter" },
          },
          fields: [
            defineField({
              type: "string",
              name: "title",
              title: "Title",
              validation: (rule) => rule.required(),
            }),
            defineField({
              type: "string",
              name: "key",
              title: "Key",
              description:
                "Stable identifier that staff-writer targets reference, e.g. corner-posts. Changing it detaches existing targets.",
              validation: (rule) =>
                rule
                  .required()
                  .regex(columnKeyPattern)
                  .error(
                    "Use lowercase letters, numbers, and single dashes (e.g. corner-posts)",
                  ),
            }),
            defineField({
              type: "text",
              name: "filter",
              title: "Article Filter (GROQ)",
              rows: 2,
              description:
                'Filter fragment applied to articles, e.g. section->slug.current == "the-corner" or defined(magazineIssue).',
              validation: (rule) => rule.required().custom(validateGroqFilter),
            }),
          ],
        }),
      ],
    }),
    defineField({
      type: "string",
      name: "totalColumnTitle",
      title: "Total Column Title",
      description:
        "Heading for the computed column that sums all section columns.",
      initialValue: "Total Web Pieces",
      hidden: ({ document }) => document?.mode !== "productivity",
    }),
  ],
});
