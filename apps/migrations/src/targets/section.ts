import { defineMigration } from "@nr/wordpress-to-sanity/core";

import { extract } from "@/utils/section/section.extract";
import { load } from "@/utils/section/section.load";
import { transform } from "@/utils/section/section.transform";

export const section = defineMigration({
  name: "section",
  title: "Section",
  documentType: "section",
  extract,
  transform,
  load,
});
