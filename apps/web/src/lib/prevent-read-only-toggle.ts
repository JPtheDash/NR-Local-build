import type { KeyboardEvent } from "react";

const READONLY_TOGGLE_KEYS = new Set([" ", "Enter"]);

export function isReadOnlyToggleKey(event: KeyboardEvent<HTMLButtonElement>) {
  return READONLY_TOGGLE_KEYS.has(event.key);
}

export type PreventableEvent = Readonly<{ preventDefault: () => void }>;

export function preventReadOnlyToggle(
  readOnly: boolean,
  event: PreventableEvent,
) {
  if (readOnly) {
    event.preventDefault();
  }
}
