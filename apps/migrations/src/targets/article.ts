import { defineMigration } from "@nr/wordpress-to-sanity/core";

import { extract } from "@/utils/article/article.extract";
import { load } from "@/utils/article/article.load";
import { transform } from "@/utils/article/article.transform";

export const article = defineMigration({
  name: "article",
  title: "Article",
  documentType: "article",
  extract,
  transform,
  load,
});
