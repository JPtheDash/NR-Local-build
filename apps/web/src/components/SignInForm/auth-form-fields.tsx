"use client";

import type {
  ChangeEvent,
  ClipboardEvent,
  ComponentPropsWithRef,
  KeyboardEvent,
  ReactNode,
} from "react";
import { useEffect, useId, useRef } from "react";

import { Label } from "@/components/Label/Label";
import { cn } from "@/lib/cn";

import { OTP_LENGTH } from "./auth-form-constants";
import type { AuthHeadingElement } from "./auth-form-constants";

/**
 * Centred content column shared by every sign-in step (email, password, password reset).
 */
export function AuthShell({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex w-full max-w-102.5 flex-col items-center gap-6">
      {children}
    </div>
  );
}

/**
 * Title for an auth step. The `as` prop picks the heading tag: `h1` on a page,
 * `h2` inside a modal whose own title is the page's primary heading.
 */
export function AuthHeading({
  as: HeadingTag = "h1",
  children,
}: Readonly<{ as?: AuthHeadingElement; children: ReactNode }>) {
  return <HeadingTag className="heading-md-regular">{children}</HeadingTag>;
}

type AuthTextFieldProps = Readonly<
  Omit<ComponentPropsWithRef<"input">, "id" | "className"> & {
    label: string;
    /** When set, the field is marked invalid and the message is shown as an alert. */
    error?: string | null;
    /**
     * Optional right-aligned content on the same line as the label — typically
     * a small inline action (e.g. a "Forgot password?" link).
     */
    labelTrailing?: ReactNode;
  }
>;

/**
 * Labelled text input with inline error messaging, shared across the sign-in
 * steps so every field renders identically.
 *
 * TODO: replace with the design-system `Input` component once #92 lands.
 */
export function AuthTextField({
  label,
  error,
  labelTrailing,
  ...inputProps
}: AuthTextFieldProps) {
  const inputId = useId();
  const errorId = useId();
  const hasError = error != null && error !== "";

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex w-full items-center justify-between gap-2">
        <Label htmlFor={inputId} size="md">
          {label}
        </Label>
        {labelTrailing}
      </div>
      <input
        id={inputId}
        aria-describedby={hasError ? errorId : undefined}
        aria-invalid={hasError}
        className={cn(
          "border-border-input-default bg-bg-input-default",
          "h-10 w-full rounded-sm border px-4",
          "body-sm-regular text-text-input-base-focused placeholder:text-text-input-base-default",
          "transition-colors duration-150",
          "focus:border-border-input-focused focus:outline-none",
        )}
        {...inputProps}
      />
      {hasError && (
        <p
          id={errorId}
          role="alert"
          className="body-xs-regular text-text-base-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}

type AuthOtpInputProps = Readonly<{
  /** The entered digits as a contiguous string, 0–`OTP_LENGTH` characters. */
  value: string;
  onChange: (value: string) => void;
  /**
   * Fired once each time the value reaches `OTP_LENGTH`.
   */
  onComplete?: (value: string) => void;
  /** Accessible name for the input group and each of its boxes. */
  label: string;
  disabled?: boolean;
  invalid?: boolean;
}>;

/**
 * Segmented verification-code input: one box per digit, with auto-advance,
 * backspace-retreat, arrow-key navigation, and paste distribution. `value` is
 * kept as a single contiguous string so callers can submit it directly.
 */
export function AuthOtpInput({
  value,
  onChange,
  onComplete,
  label,
  disabled,
  invalid,
}: AuthOtpInputProps) {
  const boxesRef = useRef<Map<number, HTMLInputElement>>(new Map());
  // Records the value we last fired `onComplete` for, so a completed-but-
  // rejected code held at full length does not retrigger. Cleared when the
  // value falls back below the full length, so editing re-arms the callback.
  const lastCompletedRef = useRef<string | null>(null);

  // Tracks completion in an effect (rather than from `commit`) so a value
  // that mounts already at full length — e.g. a hydrated form, or a story —
  // still notifies its host. The effect reacts to a controlled prop reaching
  // a threshold, not an in-component event, so the "no-event-handler" rule
  // does not apply.
  /* eslint-disable react-you-might-not-need-an-effect/no-event-handler */
  useEffect(() => {
    if (value.length < OTP_LENGTH) {
      lastCompletedRef.current = null;
      return;
    }
    if (lastCompletedRef.current === value) {
      return;
    }
    lastCompletedRef.current = value;
    onComplete?.(value);
  }, [value, onComplete]);
  /* eslint-enable react-you-might-not-need-an-effect/no-event-handler */

  function focusBox(index: number) {
    const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, index));
    boxesRef.current.get(clamped)?.focus();
  }

  function commit(next: string, focusIndex: number) {
    onChange(next.slice(0, OTP_LENGTH));
    focusBox(focusIndex);
  }

  function handleChange(index: number, event: ChangeEvent<HTMLInputElement>) {
    const typed = event.target.value.replaceAll(/\D/g, "");
    if (typed === "") {
      onChange(value.slice(0, index) + value.slice(index + 1));
      return;
    }
    // `slice(0, index)` returns the whole string when index is past the end,
    // so typing always appends or replaces in place — never leaves a gap.
    commit(
      value.slice(0, index) + typed + value.slice(index + 1),
      index + typed.length,
    );
  }

  function handleKeyDown(
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Backspace" && !value.at(index)) {
      event.preventDefault();
      commit(value.slice(0, Math.max(0, index - 1)), index - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusBox(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusBox(index + 1);
    }
  }

  function handlePaste(index: number, event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").replaceAll(/\D/g, "");
    if (pasted === "") {
      return;
    }
    const next = (value.slice(0, index) + pasted).slice(0, OTP_LENGTH);
    commit(next, next.length);
  }

  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-full justify-between gap-2"
    >
      {Array.from({ length: OTP_LENGTH }, (_, index) => (
        <input
          /* Fixed-length, never-reordered list — positional key is correct. */
          key={`otp-box-${index}`}
          ref={(el) => {
            if (!el) {
              return;
            }
            boxesRef.current.set(index, el);
            return () => {
              boxesRef.current.delete(index);
            };
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={1}
          value={value.at(index) ?? ""}
          aria-label={`${label} digit ${index + 1}`}
          aria-invalid={invalid}
          disabled={disabled}
          onChange={(event) => handleChange(index, event)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={(event) => handlePaste(index, event)}
          onFocus={(event) => event.target.select()}
          className={cn(
            "aspect-square max-w-15 min-w-0 flex-1 rounded-sm border text-center",
            "border-border-input-default bg-bg-input-default",
            "heading-md-regular text-text-input-base-focused",
            "transition-colors duration-150",
            "focus:border-border-input-focused focus:outline-none",
          )}
        />
      ))}
    </div>
  );
}
