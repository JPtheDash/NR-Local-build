import { ThemeProvider } from "@sanity/ui";
import type { ObjectFieldProps, Reference } from "sanity";

export function ArticleSectionFieldName(props: ObjectFieldProps<Reference>) {
  return <ThemeProvider>{props.renderDefault(props)}</ThemeProvider>;
}
