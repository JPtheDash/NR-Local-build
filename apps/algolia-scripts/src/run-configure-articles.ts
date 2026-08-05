import { configureIndex } from "@nr/algolia/configure-index";
import { configureQuerySuggestions } from "@nr/algolia/configure-query-suggestions";
import { getIndexName } from "@nr/algolia/get-index-name";

export async function runConfigureArticles(dataset: string): Promise<string> {
  await configureIndex(dataset);
  await configureQuerySuggestions(dataset);
  return getIndexName("articles", dataset);
}
