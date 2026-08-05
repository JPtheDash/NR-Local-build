import { DEFAULT_BREAKPOINTS_SIZES } from "@/hooks/default-breakpoint-sizes";

const BREAKPOINT_VARIABLE_VALUES: Record<string, string> = {
  "--breakpoint-sm": `${DEFAULT_BREAKPOINTS_SIZES.sm}px`,
  "--breakpoint-md": `${DEFAULT_BREAKPOINTS_SIZES.md}px`,
  "--breakpoint-lg": `${DEFAULT_BREAKPOINTS_SIZES.lg}px`,
  "--breakpoint-xl": `${DEFAULT_BREAKPOINTS_SIZES.xl}px`,
};

export function buildCssVariableValueMock() {
  return {
    // eslint-disable-next-line @eslint-react/no-unnecessary-use-prefix -- mirrors the useCssVariableValue hook name it stands in for
    useCssVariableValue: (variables: readonly string[]) =>
      Object.fromEntries(
        variables.map((variable) => [
          variable,
          BREAKPOINT_VARIABLE_VALUES[variable],
        ]),
      ),
  };
}
