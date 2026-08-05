import { env } from "./env";
import { runConfigureArticles } from "./run-configure-articles";

const indexName = await runConfigureArticles(env.SANITY_DATASET);
console.log(
  `Done. "${indexName}" settings, sort replicas, and Query Suggestions configured.`,
);
