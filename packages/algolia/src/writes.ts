import type { ArticleRecord } from "./article-record";
import { getAlgoliaClient } from "./client";
import { getIndexName } from "./get-index-name";

export const indexArticle = (record: ArticleRecord, dataset: string) =>
  getAlgoliaClient().addOrUpdateObject({
    indexName: getIndexName("articles", dataset),
    objectID: record.objectID,
    body: record,
  });

export const deleteArticle = (objectID: string, dataset: string) =>
  getAlgoliaClient().deleteObject({
    indexName: getIndexName("articles", dataset),
    objectID,
  });

export const batchIndexArticles = (
  indexName: string,
  objects: ArticleRecord[],
) => getAlgoliaClient().saveObjects({ indexName, objects });

export const replaceAllArticles = (objects: ArticleRecord[], dataset: string) =>
  getAlgoliaClient().replaceAllObjects({
    indexName: getIndexName("articles", dataset),
    objects,
    scopes: ["settings", "synonyms", "rules"],
    batchSize: 1000,
  });
