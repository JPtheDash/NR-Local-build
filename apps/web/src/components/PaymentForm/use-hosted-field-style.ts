import { useMemo } from "react";

import { useCssVariableValue } from "@/hooks/use-css-variable-value";

export type RecurlyFieldStyle = Readonly<{
  fontColor: string;
  fontFamily: string;
  fontSize: string;
  fontWeight: string;
  lineHeight: string;
  letterSpacing: string;
  padding: string;
  horizontalPadding: string;
  textAlign: "left" | "center" | "right";
  placeholderColor: string;
}>;

const BODY_SM_VARIABLES = [
  "--font-family-body",
  "--font-size-body-sm",
  "--font-weight-body-regular",
  "--letter-spacing-body-sm",
  "--color-text-input-base-selected",
  "--color-text-input-base-default",
  "--spacing-4",
  "--spacing-10",
] as const;

export function useHostedFieldStyle(): RecurlyFieldStyle {
  const vars = useCssVariableValue(BODY_SM_VARIABLES);

  return useMemo<RecurlyFieldStyle>(
    () => ({
      fontColor: vars["--color-text-input-base-selected"] ?? "",
      fontFamily: vars["--font-family-body"] ?? "",
      fontSize: vars["--font-size-body-sm"] ?? "",
      fontWeight: vars["--font-weight-body-regular"] ?? "",
      lineHeight: vars["--spacing-10"] ?? "",
      letterSpacing: vars["--letter-spacing-body-sm"] ?? "",
      padding: `0 ${vars["--spacing-4"] ?? ""}`,
      horizontalPadding: vars["--spacing-4"] ?? "",
      textAlign: "left",
      placeholderColor: vars["--color-text-input-base-default"] ?? "",
    }),
    [vars],
  );
}
