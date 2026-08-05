import { BookIcon } from "@sanity/icons/Book";
import { defineArrayMember, defineField, defineType } from "sanity";

export const magazineIssue = defineType({
  type: "document",
  name: "magazineIssue",
  title: "Magazine Issue",
  icon: BookIcon,
  fields: [
    defineField({
      type: "string",
      name: "title",
      title: "Issue Title",
      description: 'e.g. "May 2026"',
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "slug",
      name: "slug",
      title: "Slug",
      options: {
        source: "title",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "date",
      name: "coverDate",
      title: "Cover Date",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "number",
      name: "volume",
      title: "Volume",
      validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({
      type: "number",
      name: "issueNumber",
      title: "Issue Number",
      validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({
      type: "heroImage",
      name: "coverImage",
      title: "Cover Image",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "text",
      name: "coverLines",
      title: "Cover Lines / Teaser Copy",
    }),
    defineField({
      type: "array",
      name: "featuredArticles",
      title: "Featured Articles",
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }] })],
    }),
  ],
  preview: {
    select: {
      title: "title",
      coverDate: "coverDate",
      volume: "volume",
      issueNumber: "issueNumber",
      media: "coverImage.image",
    },
    prepare({ title, coverDate, volume, issueNumber, media }) {
      const volumeIssue =
        volume != null && issueNumber != null
          ? `Vol. ${String(volume)}, No. ${String(issueNumber)}`
          : undefined;
      const subtitle = [coverDate, volumeIssue].filter(Boolean).join(" · ");

      return {
        title: title ?? "Magazine Issue",
        subtitle: subtitle.length > 0 ? subtitle : undefined,
        media,
      };
    },
  },
});
