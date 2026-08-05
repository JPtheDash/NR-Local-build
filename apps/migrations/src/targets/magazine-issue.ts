import { defineMigration } from "@nr/wordpress-to-sanity/core";

import { extract } from "@/utils/magazine-issue/magazine-issue.extract";
import { load } from "@/utils/magazine-issue/magazine-issue.load";
import { transform } from "@/utils/magazine-issue/magazine-issue.transform";

export const magazineIssue = defineMigration({
  name: "magazine-issue",
  title: "Magazine Issue",
  documentType: "magazineIssue",
  extract,
  transform,
  load,
});
