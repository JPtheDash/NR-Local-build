import { ThemeProvider } from "@sanity/ui";
import type { FieldProps } from "sanity";
import { useFormValue } from "sanity";

import { isArticleType } from "../lib/article/article-type";
import type { ArticleType } from "../lib/article/article-type";

type ArticleTypeAwareFieldName = "title" | "summaryDek" | "heroImage";

const titlesByField = {
  title: { podcast: "Episode Title", default: "Title" },
  summaryDek: {
    podcast: "Description / Show Notes",
    video: "Description / Summary",
    default: "Summary/Dek",
  },
  heroImage: { video: "Thumbnail Image", default: "Hero Image" },
} as const satisfies Record<
  ArticleTypeAwareFieldName,
  Partial<Record<ArticleType, string>> & { default: string }
>;

const resolveTitle = (
  fieldName: ArticleTypeAwareFieldName,
  articleType: unknown,
): string => {
  const titles = titlesByField[fieldName];

  if (isArticleType(articleType) && articleType in titles) {
    const title = titles[articleType as keyof typeof titles];
    if (typeof title === "string") {
      return title;
    }
  }

  return titles.default;
};

const createArticleTypeAwareFieldName = (
  fieldName: ArticleTypeAwareFieldName,
) =>
  function ArticleTypeAwareFieldName(props: FieldProps) {
    const articleType = useFormValue(["articleType"]);
    const title = resolveTitle(fieldName, articleType);

    return (
      <ThemeProvider>{props.renderDefault({ ...props, title })}</ThemeProvider>
    );
  };

export const ArticleTitleFieldName = createArticleTypeAwareFieldName("title");
export const ArticleDescriptionFieldName =
  createArticleTypeAwareFieldName("summaryDek");
export const ArticleHeroImageFieldName =
  createArticleTypeAwareFieldName("heroImage");
