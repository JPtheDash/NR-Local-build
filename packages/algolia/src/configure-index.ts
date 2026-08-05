import type { IndexSettings } from "algoliasearch";
import { getAlgoliaClient } from "./client";
import { getIndexName } from "./get-index-name";

const articleIndexSettings = (indexName: string): IndexSettings => ({
  searchableAttributes: [
    "unordered(title)",
    "unordered(authors)",
    "unordered(dek,extendedDek)",
    "unordered(whyThisMatters,body)",
    "unordered(seoTitle,seoDescription)",
  ],
  attributesForFaceting: [
    "sectionId",
    "topicIds",
    "authorIds",
    "authors",
    "articleType",
    "publicationTimestamp",
    "filterOnly(tags)",
  ],
  replicas: [
    `virtual(${indexName}_date_desc)`,
    `virtual(${indexName}_date_asc)`,
  ],
  attributesToRetrieve: [
    "title",
    "dek",
    "sectionId",
    "sectionSlug",
    "podcastSeriesSlug",
    "topicIds",
    "authorIds",
    "authors",
    "articleType",
    "heroImage",
    "heroImageAlt",
    "publicationDate",
    "slug",
    "customByline",
  ],
});

const articleDateReplicaIndexSettings = (
  direction: "desc" | "asc",
): IndexSettings => ({
  customRanking: [`${direction}(publicationTimestamp)`],
});

export async function configureIndex(
  dataset: string,
  indexName = getIndexName("articles", dataset),
): Promise<void> {
  const client = getAlgoliaClient();
  await client.setSettings({
    indexName,
    indexSettings: articleIndexSettings(indexName),
  });
  await client.setSettings({
    indexName: `${indexName}_date_desc`,
    indexSettings: articleDateReplicaIndexSettings("desc"),
  });
  await client.setSettings({
    indexName: `${indexName}_date_asc`,
    indexSettings: articleDateReplicaIndexSettings("asc"),
  });
}
