"use client";

import { useEffect, useState } from "react";

const normalizeValue = (
  value: string | undefined,
  rootFontSize: number,
): string | undefined => {
  if (!value) {
    return undefined;
  }

  const trimmedValue = value.trim();

  if (trimmedValue.endsWith("rem") || trimmedValue.endsWith("em")) {
    const unitlessValue = Number.parseFloat(trimmedValue);
    return Number.isNaN(unitlessValue)
      ? undefined
      : `${unitlessValue * rootFontSize}px`;
  }

  return trimmedValue;
};

const readValuesFromElement = (
  rootElement: Element,
  variables: readonly string[],
): Record<string, string | undefined> => {
  const result: Record<string, string | undefined> = {};
  const rootFontSize = Number.parseFloat(
    window.getComputedStyle(rootElement).fontSize,
  );
  const computedStyle = window.getComputedStyle(rootElement);

  for (const variable of variables) {
    result[variable] = normalizeValue(
      computedStyle.getPropertyValue(variable),
      rootFontSize,
    );
  }

  return result;
};

const readSnapshot = (
  variables: readonly string[],
): Record<string, string | undefined> => {
  if (typeof window === "undefined") {
    return {};
  }

  const rootElement = document.querySelector(".nationalreview");

  if (!rootElement) {
    return {};
  }

  return readValuesFromElement(rootElement, variables);
};

export const useCssVariableValue = (
  variables: readonly string[],
): Record<string, string | undefined> => {
  const [values, setValues] = useState<Record<string, string | undefined>>(() =>
    readSnapshot(variables),
  );

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const rootElement = document.querySelector(".nationalreview");

    if (!rootElement) {
      return;
    }

    const update = () => {
      setValues(readSnapshot(variables));
    };

    window.addEventListener("resize", update, { passive: true });

    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(rootElement);

    return () => {
      window.removeEventListener("resize", update);
      resizeObserver.disconnect();
    };
  }, [variables]);

  return values;
};
