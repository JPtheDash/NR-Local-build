import { Flex, Text } from "@sanity/ui";
import { useEffect, useState } from "react";
import { set, unset, useFormValue } from "sanity";
import type { NumberInputProps } from "sanity";

import { isStandardArticle } from "../lib/article/article-type-guards";

const WORDS_PER_MINUTE = 230;
// Recompute at most this often while typing, so a keystroke never triggers a
// full-document word count on the editor's render path.
const RECOMPUTE_DEBOUNCE_MS = 300;

type PortableTextChild = { text?: unknown };
type PortableTextBlock = { _type?: unknown; children?: unknown };

const countWords = (blocks: unknown): number => {
  if (!Array.isArray(blocks)) {
    return 0;
  }

  const text = blocks
    .filter(
      (block): block is Required<Pick<PortableTextBlock, "children">> =>
        !!block &&
        typeof block === "object" &&
        (block as PortableTextBlock)._type === "block" &&
        Array.isArray((block as PortableTextBlock).children),
    )
    .map((block) =>
      (block.children as PortableTextChild[])
        .map((child) => (typeof child.text === "string" ? child.text : ""))
        .join(""),
    )
    .join(" ");

  return text.split(/\s+/).filter(Boolean).length;
};

const readingTimeFromWords = (words: number): number =>
  words === 0 ? 0 : Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));

// Reading Time is derived from the body copy, so it is displayed read-only and
// kept in sync as the writer types. It only applies to standard articles.
export function ArticleReadingTimeInput(props: NumberInputProps) {
  const { value, onChange } = props;
  const articleType = useFormValue(["articleType"]);
  const bodyCopy = useFormValue(["bodyCopy"]);
  const standard = isStandardArticle({ articleType });

  // The word count is debounced off the render path: a keystroke only re-renders
  // this small label and resets the timer — the O(document) count runs after the
  // writer pauses, not on every character.
  const [minutes, setMinutes] = useState(() =>
    standard ? readingTimeFromWords(countWords(bodyCopy)) : 0,
  );

  useEffect(() => {
    if (!standard) {
      setMinutes(0);
      return;
    }
    const handle = setTimeout(
      () => setMinutes(readingTimeFromWords(countWords(bodyCopy))),
      RECOMPUTE_DEBOUNCE_MS,
    );
    return () => clearTimeout(handle);
  }, [standard, bodyCopy]);

  useEffect(() => {
    if (!standard || value === minutes) {
      return;
    }
    onChange(minutes > 0 ? set(minutes) : unset());
  }, [standard, minutes, value, onChange]);

  if (!standard) {
    return null;
  }

  return (
    <Flex align="center" gap={2}>
      <Text size={1} muted={minutes === 0}>
        {minutes > 0
          ? `${minutes} min read`
          : "Updates as you write the body copy"}
      </Text>
    </Flex>
  );
}
