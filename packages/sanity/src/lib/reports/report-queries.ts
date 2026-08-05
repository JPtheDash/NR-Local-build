import { defineQuery } from "groq";
import type { SanityClient } from "sanity";

import type {
  REPORT_AUTHORS_QUERY_RESULT,
  REPORT_COLUMN_ARTICLES_QUERY_RESULT,
} from "../../../sanity.types";
import type {
  ArticlesByColumn,
  AuthorReportConfig,
  ReportAuthor,
} from "./report-types";

export const REPORT_AUTHORS_QUERY = defineQuery(`*[
  _type == "contributorTerms"
  && !(_id in path("drafts.**"))
  && contributorType == $contributorType
  && defined(person)
]{
  "_id": person->_id,
  "name": person->displayNameByline,
  sectionTargets[]{ columnKey, monthlyTarget },
  ratePerArticle
} | order(name asc)`);

// The `(true)` placeholder stands in for the editor-authored column filter so
// typegen can statically analyze the projection; buildColumnArticlesQuery
// splices the real filter in at runtime. Undated pieces are placed in the range
// by their published creation instant, so a published article never falls out
// of the report just because its publication date was left blank.
export const REPORT_COLUMN_ARTICLES_QUERY = defineQuery(`*[
  _type == "article"
  && !(_id in path("drafts.**"))
  && isArchivalContent != true
  && count(byline.authors) > 0
  && (
    (defined(publicationDate) && publicationDate >= $startDate && publicationDate < $endExclusiveDate)
    || (!defined(publicationDate) && _createdAt >= $startInstant && _createdAt < $endExclusiveInstant)
  )
  && (true)
]{
  _id,
  title,
  "publicationDate": coalesce(publicationDate, _createdAt),
  "authorRefs": byline.authors[]._ref
}`);

/**
 * One query per report column. The column filter is editor-authored GROQ
 * from the authorReport document, validated at authoring time and executed
 * with the viewing editor's own Studio credentials — it grants no access
 * beyond what they already have in Vision.
 */
export const buildColumnArticlesQuery = (filter: string): string =>
  REPORT_COLUMN_ARTICLES_QUERY.replace("&& (true)", () => `&& (${filter})`);

const dedupeAuthors = (authors: ReportAuthor[]): ReportAuthor[] => {
  const seen = new Set<string>();
  return authors.filter((author) => {
    if (!author._id || seen.has(author._id)) {
      return false;
    }
    seen.add(author._id);
    return true;
  });
};

export type ReportData = Readonly<{
  authors: ReportAuthor[];
  articlesByColumn: ArticlesByColumn;
}>;

export const fetchReportData = async (
  client: SanityClient,
  config: AuthorReportConfig,
  range: Readonly<{
    startDate: string;
    endExclusiveDate: string;
    startInstant: string;
    endExclusiveInstant: string;
  }>,
): Promise<ReportData> => {
  const authorsPromise = client.fetch<REPORT_AUTHORS_QUERY_RESULT>(
    REPORT_AUTHORS_QUERY,
    {
      contributorType: config.rowSource,
    },
  );
  const columnPromises = config.columns.map(async (column) => {
    const articles = await client.fetch<REPORT_COLUMN_ARTICLES_QUERY_RESULT>(
      buildColumnArticlesQuery(column.filter),
      {
        startDate: range.startDate,
        endExclusiveDate: range.endExclusiveDate,
        startInstant: range.startInstant,
        endExclusiveInstant: range.endExclusiveInstant,
      },
    );
    return [column.key, articles] as const;
  });
  const [authors, ...columnEntries] = await Promise.all([
    authorsPromise,
    ...columnPromises,
  ]);
  return {
    authors: dedupeAuthors(authors),
    articlesByColumn: Object.fromEntries(columnEntries),
  };
};
