import { algoliasearch } from "algoliasearch";

import { env } from "./env";

import type { Algoliasearch } from "algoliasearch";

let searchClient: Algoliasearch | undefined;
let querySuggestions:
  ReturnType<Algoliasearch["initQuerySuggestions"]> | undefined;

export const getAlgoliaClient = (): Algoliasearch => {
  if (!searchClient) {
    const appId = env.ALGOLIA_APP_ID;
    const apiKey = env.ALGOLIA_WRITE_KEY;
    if (!appId || !apiKey) {
      throw new Error("ALGOLIA_APP_ID and ALGOLIA_WRITE_KEY are required");
    }
    searchClient = algoliasearch(appId, apiKey);
  }
  return searchClient;
};

const querySuggestionsRegion = (
  region: "eu" | "us" | undefined,
): "eu" | "us" => {
  if (!region) {
    throw new Error('ALGOLIA_REGION must be "us" or "eu"');
  }
  return region;
};

export const getQuerySuggestionsClient = (): ReturnType<
  Algoliasearch["initQuerySuggestions"]
> => {
  if (!querySuggestions) {
    querySuggestions = getAlgoliaClient().initQuerySuggestions({
      region: querySuggestionsRegion(env.ALGOLIA_REGION),
    });
  }
  return querySuggestions;
};
