import { defineMigration } from "@nr/wordpress-to-sanity/core";

import { extract } from "@/utils/topic/topic.extract";
import { load } from "@/utils/topic/topic.load";
import { transform } from "@/utils/topic/topic.transform";

export const topic = defineMigration({
  name: "topic",
  title: "Topic",
  documentType: "topic",
  extract,
  transform,
  load,
});
