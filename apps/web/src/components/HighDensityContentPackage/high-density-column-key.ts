import type { HighDensityColumn } from "@/components/HighDensityContentPackage/HighDensityContentPackage";

/** A column's content identity — the render key, and what mapping dedupes on. */
export const highDensityColumnKey = (column: HighDensityColumn): string => {
  if (column.type === "cardList") {
    return column.items.map((item) => item.id).join("-");
  }

  if (column.type === "featured") {
    return column.column.featured.id;
  }

  if (column.type === "media") {
    return column.video.articleId;
  }

  return column.item.id;
};
