import type { AppleNewsThemeValues } from "../../theme-types";
import type { AnfComponent, AnfTextFormat } from "../anf-types";
import { getBodyColumnSpan, getBodyOffset } from "../layout";
import type { AnfRegistry } from "../registry";
import { registerComponentLayout } from "../registry";
import type { HeadingLevel } from "../text-styles";
import { registerHeadingTextStyle } from "../text-styles";

const registerHeadingLayout = (
  registry: AnfRegistry,
  theme: AppleNewsThemeValues,
  level: HeadingLevel,
): string =>
  registerComponentLayout(registry, `heading-layout-${level}`, {
    columnStart: getBodyOffset(theme),
    columnSpan: getBodyColumnSpan(theme),
    margin: { top: 15, bottom: 15 },
  });

export const buildHeadingComponent = ({
  level,
  text,
  format,
  theme,
  registry,
}: {
  level: HeadingLevel;
  text: string;
  format: AnfTextFormat;
  theme: AppleNewsThemeValues;
  registry: AnfRegistry;
}): AnfComponent => ({
  role: `heading${level}`,
  text,
  format,
  textStyle: registerHeadingTextStyle(theme, registry, level),
  layout: registerHeadingLayout(registry, theme, level),
});
