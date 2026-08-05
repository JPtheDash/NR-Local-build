import type { AriaAttributes, Ref } from "react";

export type InputStatus = "default" | "error" | "success";

export const inputHasValue = (value: string) => value.length > 0;

export const resolveHasValueFromProps = (
  value?: string | number | readonly string[],
  defaultValue?: string | number | readonly string[],
): boolean | null => {
  if (value !== undefined) {
    return inputHasValue(String(value));
  }
  if (defaultValue !== undefined) {
    return inputHasValue(String(defaultValue));
  }
  return null;
};

export const resolveInputRef = (ref: Ref<HTMLInputElement>) => {
  if (typeof ref === "function") {
    return null;
  }
  return ref?.current ?? null;
};

export const syncInputHasValueAttribute = (element: HTMLInputElement) => {
  if (inputHasValue(element.value)) {
    element.dataset.hasValue = "";
    return;
  }
  delete element.dataset.hasValue;
};

export const clearNativeInputValue = (element: HTMLInputElement) => {
  element.value = "";
  syncInputHasValueAttribute(element);
};

export const joinDescribedBy = (...ids: (string | undefined)[]) => {
  const joined = ids.filter(Boolean).join(" ");
  if (joined === "") {
    return;
  }
  return joined;
};

export const descriptionLiveRole = (status: InputStatus) => {
  if (status === "error") {
    return "alert";
  }
  if (status === "success") {
    return "status";
  }
};

type InputAriaProps = Readonly<{
  status: InputStatus;
  descriptionId: string | undefined;
  ariaDescribedByFromProps?: string;
  ariaErrorMessageFromProps?: string;
  ariaInvalidFromProps: AriaAttributes["aria-invalid"];
}>;

export const resolveInputAria = ({
  status,
  descriptionId,
  ariaDescribedByFromProps,
  ariaErrorMessageFromProps,
  ariaInvalidFromProps,
}: InputAriaProps) => {
  const helperDescribedById = status === "error" ? undefined : descriptionId;
  const describedBy = joinDescribedBy(
    helperDescribedById,
    ariaDescribedByFromProps,
  );
  const errorMessageId =
    status === "error" && descriptionId != null
      ? descriptionId
      : ariaErrorMessageFromProps;
  const invalid = status === "error" ? true : ariaInvalidFromProps;

  return {
    describedBy,
    errorMessageId,
    invalid,
  } as const;
};
