import { defineMigration } from "@nr/wordpress-to-sanity/core";

import { extract } from "@/utils/author/author.extract";
import { load } from "@/utils/author/author.load";
import { transform } from "@/utils/author/author.transform";

export const author = defineMigration({
  name: "author",
  title: "Author",
  documentType: "person",
  extract,
  transform,
  load,
});
