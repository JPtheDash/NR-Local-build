import { defineMigration } from "@nr/wordpress-to-sanity/core";

import { extract } from "@/utils/magazine-section/magazine-section.extract";
import { load } from "@/utils/magazine-section/magazine-section.load";
import { transform } from "@/utils/magazine-section/magazine-section.transform";

export const magazineSection = defineMigration({
  name: "magazine-section",
  title: "Magazine Section",
  documentType: "magazineSection",
  extract,
  transform,
  load,
});
