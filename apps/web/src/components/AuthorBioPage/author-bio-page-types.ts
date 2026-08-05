import type { AUTHOR_BIO_PAGE_QUERY_RESULT } from "@nr/sanity/types";

export type AuthorBioPage = NonNullable<AUTHOR_BIO_PAGE_QUERY_RESULT>;

export type AuthorBioContentPackage = NonNullable<
  AuthorBioPage["contentPackages"]
>[number];

export type AuthorBioPoolArticle = AuthorBioPage["latestArticles"][number];

export type AuthorBioPoolEpisode = AuthorBioPage["latestEpisodes"][number];
