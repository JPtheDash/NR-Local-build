import { getQuerySuggestionsClient } from "./client";
import { getIndexName } from "./get-index-name";

export async function configureQuerySuggestions(
  dataset: string,
  type = "articles",
): Promise<void> {
  const source = getIndexName(type, dataset);
  const indexName = `${source}_query_suggestions`;
  const configuration = {
    sourceIndices: [
      {
        indexName: source,
        generate: [["sectionId"], ["topicIds"]],
        minHits: 3,
        minLetters: 3,
      },
    ],
    languages: ["en"],
  };

  const client = getQuerySuggestionsClient();
  try {
    await client.updateConfig({ indexName, configuration });
  } catch {
    await client.createConfig({ indexName, ...configuration });
  }
}
