import { env } from "./env";
import { runReindexArticles } from "./run-reindex-articles";

const result = await runReindexArticles({
  projectId: env.SANITY_PROJECT_ID,
  dataset: env.SANITY_DATASET,
  token: env.SANITY_API_READ_TOKEN,
});

console.log(
  `Done. Replaced ${result.indexedCount} searchable articles in "${result.indexName}" (${result.fetchedCount} fetched from Sanity).`,
);
