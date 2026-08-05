import { stegaClean } from "next-sanity";

import type { TopicWithIdProjection } from "@nr/sanity/fragment-types";

export type MappedTopic = Readonly<{
  id: string;
  label: string;
  href: string;
}>;

const topicHref = (slug: string) => `/topics/${slug}`;

const cleanText = (value: string | null | undefined): string =>
  stegaClean(value ?? "").trim();

export function mapTopicList(
  topics: readonly (TopicWithIdProjection | null)[] | null | undefined,
): MappedTopic[] {
  const mapped = (topics ?? []).flatMap((topic) => {
    const id = topic?._id;
    const slug = cleanText(topic?.slug);
    const label = cleanText(topic?.title);
    if (!id || !slug || !label) {
      return [];
    }
    return [{ id, href: topicHref(slug), label }];
  });
  // The hero displays only the article's primary (first) topic.
  return mapped.slice(0, 1);
}
