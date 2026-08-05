export type Breakpoint = "sm" | "md" | "lg" | "xl";

export type BreakpointSizes = Record<Breakpoint, number>;

export const DEFAULT_BREAKPOINTS_SIZES: BreakpointSizes = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1440,
};
