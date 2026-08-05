import { z } from "zod";

import type { AuthorContentPackageAuthor } from "@/components/AuthorContentPackage/author-content-package-types";

/**
 * The carousel payload's wire shape. The route builds it from the same mapper
 * the server render uses, but it still crosses the network, so the client
 * parses it rather than trusting it.
 */
const imageSchema = z.object({
  src: z.string().min(1),
  alt: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  sizes: z.string().optional(),
  blurDataURL: z.string().min(1).optional(),
  placeholder: z.literal("blur").optional(),
});

const linkSchema = z.object({ href: z.string().min(1) });

const authorArticleSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  image: imageSchema,
  link: linkSchema,
});

export const sectionAuthorSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  link: linkSchema,
  articles: z.array(authorArticleSchema),
  image: imageSchema.optional(),
  podcast: z.object({ label: z.string().min(1), link: linkSchema }).optional(),
});

export const sectionAuthorsPageSchema = z.object({
  authors: z.array(sectionAuthorSchema),
  page: z.number().int().nonnegative(),
  hasMore: z.boolean(),
});

/**
 * What the route sends. The schema above describes the same payload but more
 * narrowly — `href` is always a plain string on the wire, where the card's own
 * prop type also allows next/link's `UrlObject` — so the parsed value stays
 * assignable to the card props while the server keeps mapping to them directly.
 */
export type SectionAuthorsPage = Readonly<{
  authors: AuthorContentPackageAuthor[];
  page: number;
  hasMore: boolean;
}>;
