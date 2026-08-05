import { z } from "zod";

import { isArticleType } from "@nr/sanity/lib/article/article-type";
import type { ArticleType } from "@nr/sanity/lib/article/article-type";
import type { InstantSearchProps } from "react-instantsearch";

export type ContentSearchClient = InstantSearchProps["searchClient"];

export const contentHitImageSchema = z.object({
  src: z.string().min(1),
  alt: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  blurDataURL: z.string().min(1).optional(),
});

export const contentHitAuthorSchema = z.object({
  _id: z.string().min(1),
  name: z.string().min(1),
  href: z.string().min(1).optional(),
});

export const contentHitTopicSchema = z.object({
  _id: z.string().min(1),
  name: z.string().min(1),
  href: z.string().min(1).optional(),
});

export const contentHitSchema = z.object({
  objectID: z.string().min(1),
  title: z.string().min(1),
  slug: z.string().min(1),
  href: z.string().min(1),
  dek: z.string().optional(),
  /** Body-lead preview for expandable listings, capped at the public teaser surface. */
  excerpt: z.string().optional(),
  eyebrow: z.string().optional(),
  /** The access level's display title (e.g. "NR Plus") when the article is gated. */
  accessLevelTitle: z.string().optional(),
  /** Whether the article has body text to expand — video/podcast articles may not. */
  hasBody: z.boolean().optional(),
  image: contentHitImageSchema.optional(),
  authors: z.array(contentHitAuthorSchema),
  topics: z.array(contentHitTopicSchema).optional(),
  publishedAt: z.string().optional(),
  savedAt: z.string().optional(),
  articleType: z.custom<ArticleType>(isArticleType).optional(),
});

export const contentListPageSchema = z.object({
  hits: z.array(contentHitSchema),
  page: z.number().int().nonnegative(),
  nbPages: z.number().int().nonnegative(),
  nbHits: z.number().int().nonnegative(),
  hitsPerPage: z.number().int().positive(),
  recommId: z.string().min(1).optional(),
});

export const authorHitSchema = z.object({
  objectID: z.string().min(1),
  name: z.string().min(1),
  href: z.string().min(1),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  shortBio: z.string().optional(),
  image: contentHitImageSchema.optional(),
});

export const authorListPageSchema = z.object({
  hits: z.array(authorHitSchema),
  page: z.number().int().nonnegative(),
  nbPages: z.number().int().nonnegative(),
  nbHits: z.number().int().nonnegative(),
  hitsPerPage: z.number().int().positive(),
});

/** The paging envelope every list backend shares, whatever its hit shape. */
export type SearchListPage = Readonly<{
  hits: readonly unknown[];
  page: number;
  nbPages: number;
  nbHits: number;
  hitsPerPage: number;
  recommId?: string;
}>;

export type ContentHitImage = z.infer<typeof contentHitImageSchema>;
export type ContentHitAuthor = z.infer<typeof contentHitAuthorSchema>;
export type ContentHit = z.infer<typeof contentHitSchema>;
export type ContentListPage = z.infer<typeof contentListPageSchema>;
export type AuthorHit = z.infer<typeof authorHitSchema>;
export type AuthorListPage = z.infer<typeof authorListPageSchema>;
