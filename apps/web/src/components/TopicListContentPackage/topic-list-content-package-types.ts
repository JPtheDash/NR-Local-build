import type { ComponentPropsWithRef } from "react";

import type { CardComponentProps } from "@/components/Card/Card";

export type Article = Readonly<
  Pick<
    CardComponentProps,
    "eyebrow" | "image" | "title" | "link" | "authors" | "size"
  >
>;

export type PrimaryArticle = Readonly<
  Article & {
    _role: "primary";
  }
>;

export type SecondaryArticle = Readonly<
  Article & {
    _role: "secondary";
  }
>;

export type TopicListArticle = PrimaryArticle | SecondaryArticle;

export type Topic = Readonly<{
  primary: PrimaryArticle;
  secondary: [SecondaryArticle, SecondaryArticle, SecondaryArticle];
  title: string;
}>;

export type TopicList = readonly [Topic, Topic, ...Topic[]] & {
  readonly length: 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
};

// ─── TopicList Content Package Component Props ──────────────────────────────────────────────────

export type TopicListContentPackageProps = Readonly<
  Omit<ComponentPropsWithRef<"section">, "children"> & {
    topics: TopicList;
    className?: string;
    topSpacing?: boolean;
  }
>;
