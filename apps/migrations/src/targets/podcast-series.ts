import { defineMigration } from "@nr/wordpress-to-sanity/core";

import { extract } from "@/utils/podcast-series/podcast-series.extract";
import { load } from "@/utils/podcast-series/podcast-series.load";
import { transform } from "@/utils/podcast-series/podcast-series.transform";

export const podcastSeries = defineMigration({
  name: "podcast-series",
  title: "Podcast Series",
  documentType: "podcastSeries",
  extract,
  transform,
  load,
});
