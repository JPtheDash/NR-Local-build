import type { AppleNewsThemeValues } from "../theme-types";
import type { AnfRegistry } from "./registry";
import { registerComponentLayout } from "./registry";

export const getLayoutColumns = (theme: AppleNewsThemeValues): number => {
  if (theme.layout_columns_override === "yes" && theme.layout_columns > 0) {
    return theme.layout_columns;
  }
  return theme.body_orientation === "center" ? 9 : 7;
};

export const getBodyColumnSpan = (theme: AppleNewsThemeValues): number =>
  theme.body_orientation === "center" ? 7 : 6;

export const getBodyOffset = (theme: AppleNewsThemeValues): number => {
  const columns = getLayoutColumns(theme);
  const span = getBodyColumnSpan(theme);
  if (theme.body_orientation === "right") {
    return columns - span;
  }
  if (theme.body_orientation === "center") {
    return Math.floor((columns - span) / 2);
  }
  return 0;
};

export const getAlignmentOffset = (theme: AppleNewsThemeValues): number =>
  theme.body_orientation === "center" ? 5 : 3;

export const registerBodyLayout = (
  registry: AnfRegistry,
  theme: AppleNewsThemeValues,
): string =>
  registerComponentLayout(registry, "body-layout", {
    columnStart: getBodyOffset(theme),
    columnSpan: getBodyColumnSpan(theme),
    margin: { top: 12, bottom: 12 },
  });

export const registerBodyLayoutLast = (
  registry: AnfRegistry,
  theme: AppleNewsThemeValues,
): string =>
  registerComponentLayout(registry, "body-layout-last", {
    columnStart: getBodyOffset(theme),
    columnSpan: getBodyColumnSpan(theme),
    margin: { top: 12, bottom: 30 },
  });

// Centered bodies narrow full-width elements to the body width, mirroring the WP plugin.
export const registerFullWidthLayout = (
  registry: AnfRegistry,
  theme: AppleNewsThemeValues,
  name: string,
  extra: Record<string, unknown> = {},
): string => {
  const placement =
    theme.body_orientation === "center"
      ? {
          columnStart: getBodyOffset(theme),
          columnSpan: getBodyColumnSpan(theme),
        }
      : { columnStart: 0, columnSpan: getLayoutColumns(theme) };
  return registerComponentLayout(registry, name, { ...placement, ...extra });
};

export const registerAnchorLayout = (
  registry: AnfRegistry,
  theme: AppleNewsThemeValues,
  side: "left" | "right",
): string => {
  const offset = getBodyOffset(theme);
  const span = getBodyColumnSpan(theme);
  const alignmentOffset = getAlignmentOffset(theme);
  const columnStart =
    side === "left" ? offset : offset + span - alignmentOffset;
  return registerComponentLayout(registry, `anchor-layout-${side}`, {
    columnStart,
    columnSpan: alignmentOffset,
  });
};
