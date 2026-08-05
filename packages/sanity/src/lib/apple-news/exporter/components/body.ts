import type { AppleNewsThemeValues } from "../../theme-types";
import type { AnfComponent, AnfTextFormat } from "../anf-types";
import { registerBodyLayout } from "../layout";
import type { AnfRegistry } from "../registry";
import {
  registerBodyTextStyle,
  registerDropcapBodyTextStyle,
} from "../text-styles";

const STARTS_ALPHANUMERIC_PATTERN = /^[0-9a-z]/i;

export const isAutoDropcapEligible = (
  theme: AppleNewsThemeValues,
  plainText: string,
): boolean =>
  theme.initial_dropcap === "yes" &&
  plainText.length >= theme.dropcap_minimum &&
  STARTS_ALPHANUMERIC_PATTERN.test(plainText);

export const buildBodyComponent = ({
  text,
  format,
  dropcap = false,
  theme,
  registry,
}: {
  text: string;
  format: AnfTextFormat;
  dropcap?: boolean;
  theme: AppleNewsThemeValues;
  registry: AnfRegistry;
}): AnfComponent => ({
  role: "body",
  text,
  format,
  textStyle: dropcap
    ? registerDropcapBodyTextStyle(theme, registry)
    : registerBodyTextStyle(theme, registry),
  layout: registerBodyLayout(registry, theme),
});
