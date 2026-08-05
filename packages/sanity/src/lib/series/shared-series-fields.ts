import { defineArrayMember, defineField } from "sanity";
import type { FieldDefinition } from "sanity";

export const sharedSeriesFields: FieldDefinition[] = [
  defineField({
    type: "string",
    name: "title",
    title: "Series Title",
    group: "content",
    validation: (rule) => rule.required(),
  }),
  defineField({
    type: "slug",
    name: "slug",
    title: "Slug",
    group: "content",
    options: {
      source: "title",
      maxLength: 96,
    },
    validation: (rule) => rule.required(),
  }),
  defineField({
    type: "text",
    name: "description",
    title: "Series Description",
    group: "content",
    validation: (rule) => rule.required(),
  }),
  defineField({
    type: "heroImage",
    name: "coverArt",
    title: "Cover Art",
    group: "content",
    validation: (rule) => rule.required(),
  }),
  defineField({
    type: "array",
    name: "hosts",
    title: "Host(s)",
    group: "content",
    of: [defineArrayMember({ type: "reference", to: [{ type: "person" }] })],
    validation: (rule) => rule.required().min(1),
  }),
  defineField({
    type: "date",
    name: "launchDate",
    title: "Launch Date",
    group: "content",
  }),
  defineField({
    type: "string",
    name: "status",
    title: "Status",
    group: "content",
    options: {
      list: [
        { title: "Active", value: "active" },
        { title: "Archived", value: "archived" },
      ],
      layout: "radio",
    },
    initialValue: "active",
    description: "Archived series are hidden from public listings.",
    validation: (rule) => rule.required(),
  }),
  defineField({
    type: "array",
    name: "topics",
    title: "Topics",
    group: "associatedTaxonomy",
    of: [defineArrayMember({ type: "reference", to: [{ type: "topic" }] })],
    validation: (rule) => rule.required().min(1),
  }),
];
