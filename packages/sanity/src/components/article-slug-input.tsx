import { Box, Button, Flex, Text, TextInput } from "@sanity/ui";
import { useCallback, useEffect, useState } from "react";
import { set, unset, useFormValue } from "sanity";
import type { ObjectInputProps, ObjectFieldProps } from "sanity";
import { useDocumentPane } from "sanity/structure";

import { slugify } from "../lib/urls/slugify";

type SlugValue = { _type?: string; current?: string };

const MAX_SLUG_LENGTH = 96;

// Lenient normalization while the writer types a custom slug — a single trailing
// hyphen is kept so partially-typed words remain editable.
const normalizeSlugInput = (input: string): string =>
  input
    .toLowerCase()
    .replaceAll(/[^a-z0-9-]+/g, "-")
    .replace(/^-+/, "")
    .slice(0, MAX_SLUG_LENGTH);

// In the Write view the slug sits under the title: it tracks the title
// automatically and is read-only until the writer clicks Edit to take manual
// control. Every other view keeps Sanity's default slug input.
export function ArticleSlugInput(props: ObjectInputProps<SlugValue>) {
  const { value, onChange, elementProps, readOnly } = props;
  const { activeViewId } = useDocumentPane();
  const title = useFormValue(["title"]);
  const titleStr = typeof title === "string" ? title : "";
  const current = value?.current ?? "";

  const [isEditing, setIsEditing] = useState(false);
  // Linked = the slug still mirrors the title. A slug that already diverges from
  // the title (a custom slug) starts unlinked so it isn't overwritten.
  const [linked, setLinked] = useState(
    () => !current || current === slugify(titleStr),
  );

  useEffect(() => {
    if (activeViewId !== "write" || readOnly || !linked) {
      return;
    }
    const next = slugify(titleStr);
    if (next === current) {
      return;
    }
    onChange(next ? set({ _type: "slug", current: next }) : unset());
  }, [activeViewId, readOnly, linked, titleStr, current, onChange]);

  const startEditing = useCallback(() => {
    setLinked(false);
    setIsEditing(true);
  }, []);

  const stopEditing = useCallback(() => setIsEditing(false), []);

  const handleManualChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const next = normalizeSlugInput(event.currentTarget.value);
      onChange(next ? set({ _type: "slug", current: next }) : unset());
    },
    [onChange],
  );

  if (activeViewId !== "write") {
    return props.renderDefault(props);
  }

  // /article/[slug] permanently redirects to the article's canonical
  // section/videos/podcasts path server-side, so linking here avoids
  // resolving the section/podcastSeries reference client-side just to
  // build a URL that would 30x to the exact same place anyway.
  const permalink = current
    ? `${window.location.origin}/article/${current}`
    : "";

  return (
    <Flex gap={2} align="center">
      {isEditing ? (
        <Box flex={1}>
          <TextInput
            {...elementProps}
            value={current}
            onChange={handleManualChange}
            readOnly={readOnly}
            placeholder="Generated from the title"
          />
        </Box>
      ) : permalink ? (
        <Text size={1}>
          <a href={permalink} target="_blank" rel="noopener noreferrer">
            {permalink}
          </a>
        </Text>
      ) : (
        <Text size={1} muted>
          Generated from the title
        </Text>
      )}
      <Button
        mode="ghost"
        fontSize={1}
        padding={2}
        text={isEditing ? "Done" : "Edit"}
        onClick={isEditing ? stopEditing : startEditing}
        disabled={readOnly}
      />
    </Flex>
  );
}

// The Write view already reads as a slug sitting under the title, so drop the
// "Slug" field label there; every other view keeps the default field chrome.
export function ArticleSlugField(props: ObjectFieldProps<SlugValue>) {
  const { activeViewId } = useDocumentPane();

  if (activeViewId === "write") {
    return <>{props.children}</>;
  }

  return props.renderDefault(props);
}
