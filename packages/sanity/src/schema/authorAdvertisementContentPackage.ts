import { defineType } from "sanity";

import { contentPackagePreviewConfig } from "../lib/content-package-preview";
import { internalLabelField } from "./internalLabel";

export const authorAdvertisementContentPackage = defineType({
  type: "object",
  name: "authorAdvertisementContentPackage",
  title: "Advertisement",
  description: "Full-width advertisement slot between content packages.",
  preview: contentPackagePreviewConfig("Advertisement"),
  fields: [internalLabelField],
});
