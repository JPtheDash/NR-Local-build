import { DEFAULT_BREAKPOINTS_SIZES } from "./default-breakpoint-sizes";
import { useCssVariableValue } from "./use-css-variable-value";
import type { BreakpointSizes } from "./default-breakpoint-sizes";

export type { Breakpoint, BreakpointSizes } from "./default-breakpoint-sizes";
export { DEFAULT_BREAKPOINTS_SIZES } from "./default-breakpoint-sizes";

export function useBreakpointSizes(): BreakpointSizes {
  const {
    "--breakpoint-sm": sm,
    "--breakpoint-md": md,
    "--breakpoint-lg": lg,
    "--breakpoint-xl": xl,
  } = useCssVariableValue([
    "--breakpoint-sm",
    "--breakpoint-md",
    "--breakpoint-lg",
    "--breakpoint-xl",
  ]);

  return {
    sm: parseInt(sm ?? DEFAULT_BREAKPOINTS_SIZES.sm.toString()),
    md: parseInt(md ?? DEFAULT_BREAKPOINTS_SIZES.md.toString()),
    lg: parseInt(lg ?? DEFAULT_BREAKPOINTS_SIZES.lg.toString()),
    xl: parseInt(xl ?? DEFAULT_BREAKPOINTS_SIZES.xl.toString()),
  };
}
