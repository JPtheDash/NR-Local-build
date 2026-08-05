import { useEffect } from "react";
import { set, useFormValue } from "sanity";
import type { StringInputProps } from "sanity";

import { isSlowArticleTemplate } from "../lib/article/article-field-visibility";

// Hero Style is only visible once Template is Slow, so an existing document
// that never had a value stored would otherwise render this field empty.
// Default it to Slow the moment it becomes visible with no value, rather
// than leaving the editor to fill in a choice that already has a sensible
// default.
export function ArticleHeroStyleInput(props: StringInputProps) {
  const { value, onChange } = props;
  const articleTemplate = useFormValue(["articleTemplate"]);

  useEffect(() => {
    if (!value && isSlowArticleTemplate({ articleTemplate })) {
      onChange(set("slow"));
    }
  }, [articleTemplate, value, onChange]);

  return props.renderDefault(props);
}
