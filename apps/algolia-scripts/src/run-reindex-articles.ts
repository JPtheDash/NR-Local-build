import type { ArticleRecord } from "@nr/algolia/article-record";
import { getIndexName } from "@nr/algolia/get-index-name";
import { isSearchable, mapArticle } from "@nr/algolia/map-article";
import { replaceAllArticles } from "@nr/algolia/writes";
import type {
  AccessLevel,
  Article,
  PodcastSeries,
  Person,
  Section,
} from "@nr/sanity/types";
import { createSyncClient } from "@nr/sanity/sync-client";
import { createImageUrlBuilder } from "@sanity/image-url";

import { buildArticleSync } from "./build-article-sync";
import { exportArticleDataset } from "./export-article-dataset";
import { readNdjsonFile } from "./read-ndjson-file";

export type ReindexArticlesInput = Readonly<{
  projectId: string;
  dataset: string;
  token: string;
}>;

export type ReindexArticlesResult = Readonly<{
  indexName: string;
  fetchedCount: number;
  indexedCount: number;
}>;

type ExportedDocument =
  Article | Person | AccessLevel | Section | PodcastSeries;

type DocumentBuckets = Readonly<{
  articles: Article[];
  personById: Map<string, Person>;
  accessLevelById: Map<string, AccessLevel>;
  sectionById: Map<string, Section>;
  podcastSeriesById: Map<string, PodcastSeries>;
}>;

function bucketDocument(doc: ExportedDocument, buckets: DocumentBuckets): void {
  switch (doc._type) {
    case "article":
      buckets.articles.push(doc);
      break;
    case "person":
      buckets.personById.set(doc._id, doc);
      break;
    case "accessLevel":
      buckets.accessLevelById.set(doc._id, doc);
      break;
    case "section":
      buckets.sectionById.set(doc._id, doc);
      break;
    case "podcastSeries":
      buckets.podcastSeriesById.set(doc._id, doc);
      break;
  }
}

export async function runReindexArticles(
  input: ReindexArticlesInput,
): Promise<ReindexArticlesResult> {
  const client = createSyncClient(input);
  const imageUrlBuilder = createImageUrlBuilder({
    projectId: input.projectId,
    dataset: input.dataset,
  });

  const exported = await exportArticleDataset({
    client,
    dataset: input.dataset,
  });

  const buckets: DocumentBuckets = {
    articles: [],
    personById: new Map(),
    accessLevelById: new Map(),
    sectionById: new Map(),
    podcastSeriesById: new Map(),
  };

  try {
    for await (const doc of readNdjsonFile<ExportedDocument>(
      exported.ndjsonPath,
    )) {
      bucketDocument(doc, buckets);
    }
  } finally {
    await exported.cleanup();
  }

  const {
    articles,
    personById,
    accessLevelById,
    sectionById,
    podcastSeriesById,
  } = buckets;

  console.log(`Exported ${articles.length} articles from Sanity`);

  const records: ArticleRecord[] = [];
  for (const article of articles) {
    const articleSync = buildArticleSync(
      article,
      personById,
      accessLevelById,
      sectionById,
      podcastSeriesById,
      imageUrlBuilder,
    );
    if (isSearchable(articleSync)) {
      records.push(mapArticle(articleSync));
    }
  }

  const indexName = getIndexName("articles", input.dataset);

  console.log(`Replacing ${records.length} records in ${indexName}...`);
  await replaceAllArticles(records, input.dataset);

  return {
    indexName,
    fetchedCount: articles.length,
    indexedCount: records.length,
  };
}
