import { BillIcon } from "@sanity/icons/Bill";
import { BookIcon } from "@sanity/icons/Book";
import { CalendarIcon } from "@sanity/icons/Calendar";
import { PlayIcon } from "@sanity/icons/Play";
import { ShareIcon } from "@sanity/icons/Share";
import { TagIcon } from "@sanity/icons/Tag";
import { defineArrayMember, defineField, defineType } from "sanity";

import { ArticleHeroStyleInput } from "../components/article-hero-style-input";
import {
  ArticleSlugField,
  ArticleSlugInput,
} from "../components/article-slug-input";
import {
  ArticleDescriptionFieldName,
  ArticleHeroImageFieldName,
  ArticleTitleFieldName,
} from "../components/article-type-aware-field-name";
import { AssignedToInput } from "../components/assigned-to-input";
import { SharedTagsInput } from "../components/shared-tags-input";
import { appleNewsField } from "../lib/article/article-apple-news-field";
import {
  hiddenUnlessPodcastArticle,
  hiddenUnlessSlowArticleTemplate,
  hiddenUnlessStandardArticle,
  hiddenUnlessVideoOrStandardArticle,
  hiddenWhenMediaArticle,
  isSlowArticleTemplate,
} from "../lib/article/article-field-visibility";
import {
  ARTICLE_TEMPLATES,
  HERO_STYLES,
} from "../lib/article/article-template";
import {
  heroImageRequiredError,
  mediaPublicationDateRequiredError,
  simplecastPodcastRequiredError,
  standardSectionRequiredError,
  summaryDekRequiredError,
} from "../lib/article/article-field-validation";
import {
  podcastSeriesArticleFields,
  sharedMediaArticleFields,
  videoEmbedArticleField,
  videoPresenterArticleField,
  videoSeriesArticleField,
} from "../lib/article/article-media-fields";
import { articleBodyCopyMembers } from "../lib/article/article-body-copy";
import { standardArticleContentFields } from "../lib/article/article-standard-fields";
import { ArticleBodyCopyPortableTextInput } from "../components/article-body-copy-portable-text-input";
import { ARTICLE_TYPES } from "../lib/article/article-type";
import { STUDIO_ROLES } from "../lib/studio-roles";
import { ArticleSectionFieldName } from "../components/article-section-editor";
import { isMediaArticle } from "../lib/article/article-type-guards";

export const article = defineType({
  type: "document",
  name: "article",
  title: "Article",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "media", title: "Media", icon: PlayIcon },
    { name: "magazine", title: "Magazine", icon: BookIcon },
    { name: "workflow", title: "Publishing & Workflow", icon: CalendarIcon },
    { name: "associatedTaxonomy", title: "Associated Taxonomy", icon: TagIcon },
    { name: "socialMedia", title: "Social Media", icon: ShareIcon },
    { name: "paywall", title: "Paywall", icon: BillIcon },
    { name: "metadata", title: "Metadata" },
  ],
  fields: [
    defineField({
      type: "string",
      name: "articleType",
      title: "Article Type",
      group: "content",
      options: {
        list: ARTICLE_TYPES.map(({ title, value }) => ({ title, value })),
        layout: "dropdown",
      },
      initialValue: "article",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "string",
      name: "articleTemplate",
      title: "Template",
      group: "content",
      options: {
        list: ARTICLE_TEMPLATES.map(({ title, value }) => ({ title, value })),
        layout: "dropdown",
      },
      initialValue: "fast",
      hidden: hiddenWhenMediaArticle,
      validation: (rule) =>
        rule.custom((value, context) => {
          if (isMediaArticle(context.document)) {
            return true;
          }
          return value ? true : "Template is required";
        }),
    }),
    defineField({
      type: "string",
      name: "heroStyle",
      title: "Hero Style",
      group: "content",
      options: {
        list: HERO_STYLES.map(({ title, value }) => ({ title, value })),
        layout: "dropdown",
      },
      initialValue: "slow",
      hidden: hiddenUnlessSlowArticleTemplate,
      components: { input: ArticleHeroStyleInput },
      validation: (rule) =>
        rule.custom((value, context) => {
          if (!isSlowArticleTemplate(context.document)) {
            return true;
          }
          return value ? true : "Hero Style is required for the Slow template";
        }),
    }),
    defineField({
      type: "string",
      name: "title",
      title: "Title",
      group: "content",
      validation: (e) => e.required(),
      components: { field: ArticleTitleFieldName },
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
      components: { field: ArticleSlugField, input: ArticleSlugInput },
    }),
    ...podcastSeriesArticleFields,
    defineField({
      type: "array",
      name: "summaryDek",
      title: "Summary/Dek",
      group: "content",
      of: articleBodyCopyMembers,
      components: {
        field: ArticleDescriptionFieldName,
        input: ArticleBodyCopyPortableTextInput,
      },
      validation: (rule) =>
        rule.custom((value, context) =>
          summaryDekRequiredError(context.document, value),
        ),
    }),
    defineField({
      type: "array",
      name: "mobileSummaryDek",
      title: "Mobile Summary/Dek",
      group: "content",
      of: articleBodyCopyMembers,
      components: { input: ArticleBodyCopyPortableTextInput },
      description:
        "Optional alternate summary shown on small screens. Falls back to the Summary/Dek when empty.",
    }),
    videoEmbedArticleField,
    defineField({
      type: "heroImage",
      name: "heroImage",
      title: "Hero Image",
      group: "content",
      components: { field: ArticleHeroImageFieldName },
      hidden: hiddenUnlessVideoOrStandardArticle,
      validation: (rule) =>
        rule.custom((value, context) =>
          heroImageRequiredError(context.document, value),
        ),
    }),
    ...sharedMediaArticleFields,
    defineField({
      type: "datetime",
      name: "publicationDate",
      title: "Publication Date",
      group: "media",
      validation: (rule) =>
        rule.custom((value, context) =>
          mediaPublicationDateRequiredError(context.document, value),
        ),
    }),
    videoPresenterArticleField,
    defineField({
      type: "simplecastPodcast",
      name: "simplecastPodcast",
      title: "Simplecast Podcast",
      group: "content",
      hidden: hiddenUnlessPodcastArticle,
      validation: (rule) =>
        rule.custom((value, context) =>
          simplecastPodcastRequiredError(context.document, value),
        ),
    }),
    videoSeriesArticleField,
    ...standardArticleContentFields,
    defineField({
      type: "datetime",
      name: "scheduledPublishAt",
      title: "Publish Date",
      group: "workflow",
      description:
        "Planned go-live date and time. Required to move an article into the Scheduled stage.",
      readOnly: ({ currentUser }) =>
        (currentUser?.roles ?? []).some(
          (role) => role.name === STUDIO_ROLES.basicWriter,
        ),
    }),
    defineField({
      type: "boolean",
      name: "isForFastTrack",
      title: "Fast Track Piece (ASAP)",
      group: "workflow",
      description:
        "Fast-track for immediate publication: skips the Scheduled stage in the editorial workflow.",
      initialValue: false,
    }),
    defineField({
      type: "object",
      name: "assignedTo",
      title: "Assigned To",
      group: "workflow",
      description:
        "The Studio user responsible for this article. Assigning someone other than yourself sends them a Slack DM.",
      components: { input: AssignedToInput },
      fields: [
        defineField({ type: "string", name: "user", title: "User" }),
        defineField({
          type: "string",
          name: "assignedBy",
          title: "Assigned By",
          readOnly: true,
        }),
      ],
    }),
    defineField({
      type: "boolean",
      name: "isArchivalContent",
      title: "Is Archival Content",
      group: "content",
      hidden: hiddenWhenMediaArticle,
    }),
    defineField({
      type: "array",
      name: "topics",
      title: "Topics",
      group: "associatedTaxonomy",
      description:
        "Topics displayed in the Article Tags component and linked to topic listing pages.",
      validation: (e) => e.required(),
      of: [defineArrayMember({ type: "reference", to: [{ type: "topic" }] })],
    }),
    defineField({
      type: "tags",
      name: "tags",
      title: "Tags",
      group: "associatedTaxonomy",
      description:
        "Tags displayed in the Article Tags component and linked to tag listing pages.",
      components: { input: SharedTagsInput },
    }),
    defineField({
      type: "reference",
      name: "section",
      title: "Section",
      group: "associatedTaxonomy",
      to: [{ type: "section" }],
      components: { field: ArticleSectionFieldName },
      options: {
        disableNew: true,
      },
      hidden: hiddenWhenMediaArticle,
      validation: (rule) =>
        rule.custom((value, context) =>
          standardSectionRequiredError(context.document, value),
        ),
    }),
    defineField({
      type: "reference",
      name: "magazineIssue",
      title: "Magazine Issue",
      group: "magazine",
      to: [{ type: "magazineIssue" }],
      options: {
        disableNew: true,
      },
      hidden: hiddenUnlessStandardArticle,
    }),
    defineField({
      type: "reference",
      name: "magazineSection",
      title: "Magazine Section",
      group: "magazine",
      to: [{ type: "magazineSection" }],
      options: {
        disableNew: true,
      },
      hidden: hiddenUnlessStandardArticle,
    }),
    defineField({
      type: "articleSocialMedia",
      name: "socialMedia",
      title: "Social Media",
      group: "socialMedia",
    }),
    defineField({
      type: "reference",
      name: "accessLevel",
      title: "Access Level",
      group: "paywall",
      to: [{ type: "accessLevel" }],
      hidden: hiddenWhenMediaArticle,
    }),
    defineField({
      type: "seoMetadata",
      name: "seoMetadata",
      title: "SEO Metadata",
      group: "metadata",
      hidden: hiddenWhenMediaArticle,
    }),
    defineField({
      type: "relatedContent",
      name: "relatedContent",
      title: "Related Content",
      group: "metadata",
    }),
    appleNewsField,
  ],
});
