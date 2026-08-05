import { defineArrayMember, defineField } from "sanity";
import type { FieldDefinition } from "sanity";

import {
  ArticleBodyCopyPortableTextInput,
  TallArticleBodyCopyPortableTextInput,
} from "../../components/article-body-copy-portable-text-input";
import { ArticleReadingTimeInput } from "../../components/article-reading-time-input";
import { articleBodyCopyMembers } from "./article-body-copy";
import {
  hiddenUnlessStandardArticle,
  hiddenWhenMediaArticle,
} from "./article-field-visibility";
import {
  standardArticleBodyCopyRequiredError,
  standardBylineRequiredError,
} from "./article-field-validation";

export const standardArticleContentFields: FieldDefinition[] = [
  defineField({
    type: "array",
    name: "bodyCopy",
    title: "Body Copy",
    group: "content",
    of: articleBodyCopyMembers,
    components: { input: TallArticleBodyCopyPortableTextInput },
    validation: (rule) =>
      rule.custom((value, context) =>
        standardArticleBodyCopyRequiredError(context.document, value),
      ),
  }),
  defineField({
    type: "array",
    name: "extendedDek",
    title: "Extended Dek",
    group: "content",
    of: articleBodyCopyMembers,
    components: { input: ArticleBodyCopyPortableTextInput },
    hidden: hiddenWhenMediaArticle,
  }),
  defineField({
    type: "bylineAuthors",
    name: "byline",
    title: "Byline",
    group: "content",
    hidden: hiddenWhenMediaArticle,
    validation: (rule) =>
      rule.custom((value, context) =>
        standardBylineRequiredError(context.document, value),
      ),
  }),
  defineField({
    type: "number",
    name: "readingTime",
    title: "Reading Time",
    group: "content",
    description: "Calculated automatically from the body copy word count.",
    hidden: hiddenWhenMediaArticle,
    components: { input: ArticleReadingTimeInput },
    validation: (rule) => rule.integer(),
  }),
  defineField({
    type: "boolean",
    name: "thinkpiece",
    title: "Thinkpiece",
    group: "content",
    hidden: hiddenWhenMediaArticle,
  }),
  defineField({
    type: "array",
    name: "whyThisMatters",
    title: "Why This Matters",
    group: "content",
    description:
      "Shown as Key Takeaways on the article page. Use the sparkle menu to generate with AI Assist from the article body.",
    of: [defineArrayMember({ type: "block" })],
    components: { input: ArticleBodyCopyPortableTextInput },
    hidden: hiddenWhenMediaArticle,
  }),
  defineField({
    type: "datetime",
    name: "breakingNewsUntil",
    title: "Breaking News Until",
    group: "workflow",
    hidden: hiddenWhenMediaArticle,
  }),
  defineField({
    type: "boolean",
    name: "showDonationCta",
    title: "Show Donation CTA",
    group: "workflow",
    hidden: hiddenWhenMediaArticle,
  }),
  defineField({
    type: "number",
    name: "magazineIssueOrder",
    title: "Magazine Issue Order",
    group: "magazine",
    hidden: hiddenUnlessStandardArticle,
  }),
  defineField({
    type: "number",
    name: "magazineStartPage",
    title: "Magazine Start Page",
    group: "magazine",
    hidden: hiddenUnlessStandardArticle,
    validation: (rule) => rule.integer().min(1),
  }),
  defineField({
    type: "file",
    name: "pdfDownload",
    title: "PDF Download",
    group: "magazine",
    description: "Optional PDF available for download from this article.",
    options: { accept: "application/pdf" },
    hidden: hiddenWhenMediaArticle,
  }),
];
