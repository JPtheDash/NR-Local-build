/**
 * Storybook-only stub for @recurly/react-recurly.
 * Aliased via viteFinal in main.ts so card hosted fields render as typed
 * inputs and RecurlyProvider / useRecurly no-op gracefully.
 */
import { Fragment, useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";

type FieldChangeEvent = Readonly<{
  empty: boolean;
  focus: boolean;
  valid: boolean;
  length: number;
}>;

type FieldStyle = {
  fontColor?: string;
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
  lineHeight?: string;
  letterSpacing?: string;
  padding?: string;
  placeholder?: { color?: string; content?: string };
};

type FieldProps = Readonly<{
  className?: string;
  style?: FieldStyle;
  onChange?: (event: FieldChangeEvent) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onReady?: (element: { focus: () => void }) => void;
}>;

const emptyFieldEvent: FieldChangeEvent = {
  empty: true,
  focus: false,
  valid: false,
  length: 0,
};

function toFieldEvent(
  value: string,
  focus: boolean,
  valid: boolean,
): FieldChangeEvent {
  return {
    empty: value.length === 0,
    focus,
    valid,
    length: value.length,
  };
}

function isValidByLuhn(value: string): boolean {
  const digits = value.replaceAll(/\D/g, "");
  if (digits.length < 12) {
    return false;
  }
  const sum = [...digits].toReversed().reduce((total, digitChar, index) => {
    const digit = Number(digitChar);
    const doubled = index % 2 === 1 ? digit * 2 : digit;
    return total + (doubled > 9 ? doubled - 9 : doubled);
  }, 0);
  return sum % 10 === 0;
}

function isValidMonth(value: string): boolean {
  return /^(0[1-9]|1[0-2])$/.test(value);
}

function isValidYear(value: string): boolean {
  return /^\d{2}$/.test(value);
}

function isValidCvv(value: string): boolean {
  return /^\d{3,4}$/.test(value);
}

function isFieldValid(
  value: string,
  validate?: (value: string) => boolean,
): boolean {
  if (value.length === 0) {
    return false;
  }
  return validate == null || validate(value);
}

export function RecurlyProvider({
  children,
  publicKey,
}: Readonly<{ children: ReactNode; publicKey?: string }>) {
  return <Fragment key={publicKey}>{children}</Fragment>;
}

export function Elements({ children }: Readonly<{ children: ReactNode }>) {
  return <>{children}</>;
}

export function ThreeDSecureAction({
  actionTokenId,
  className,
  id,
}: Readonly<{
  id?: string;
  className?: string;
  actionTokenId?: string;
}>) {
  return (
    <div
      id={id}
      className={className}
      data-testid="three-d-secure-action"
      data-action-token-id={actionTokenId}
      hidden
    />
  );
}

// eslint-disable-next-line @eslint-react/no-unnecessary-use-prefix -- mirrors @recurly/react-recurly API
export function useRecurly() {
  return {
    token: (_form: unknown, cb: (err: null, token: { id: string }) => void) => {
      cb(null, { id: "storybook-token" });
    },
  };
}

type FieldInputProps = FieldProps &
  Readonly<{
    inputMode?:
      | "search"
      | "text"
      | "none"
      | "tel"
      | "url"
      | "email"
      | "numeric"
      | "decimal";
    autoComplete?: string;
    maxLength?: number;
    validate?: (value: string) => boolean;
  }>;

function FieldInput({
  className,
  style,
  onChange,
  onFocus,
  onBlur,
  onReady,
  inputMode,
  autoComplete,
  maxLength,
  validate,
}: FieldInputProps) {
  const onChangeRef = useRef(onChange);
  const onReadyRef = useRef(onReady);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    onReadyRef.current = onReady;
  });

  useEffect(() => {
    onChangeRef.current?.(emptyFieldEvent);
  }, []);

  useEffect(() => {
    onReadyRef.current?.({ focus: () => inputRef.current?.focus() });
  }, []);

  const inputStyle: CSSProperties = {
    color: style?.fontColor,
    fontSize: style?.fontSize,
    fontWeight: style?.fontWeight,
    lineHeight: style?.lineHeight,
    letterSpacing: style?.letterSpacing,
    padding: style?.padding,
  };

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode={inputMode}
      autoComplete={autoComplete}
      maxLength={maxLength}
      placeholder={style?.placeholder?.content}
      className={`${className ?? ""} body-sm-regular text-text-input-base-selected placeholder:text-text-input-base-default h-full min-h-0 min-w-0 border-0 bg-transparent outline-none`}
      style={inputStyle}
      onChange={(event) => {
        const { value } = event.target;
        onChangeRef.current?.(
          toFieldEvent(value, true, isFieldValid(value, validate)),
        );
      }}
      onFocus={(event) => {
        const { value } = event.currentTarget;
        onChangeRef.current?.(
          toFieldEvent(value, true, isFieldValid(value, validate)),
        );
        onFocus?.();
      }}
      onBlur={(event) => {
        const { value } = event.target;
        onChangeRef.current?.(
          toFieldEvent(value, false, isFieldValid(value, validate)),
        );
        onBlur?.();
      }}
    />
  );
}

export function CardNumberElement(props: FieldProps) {
  return (
    <FieldInput
      {...props}
      inputMode="numeric"
      autoComplete="cc-number"
      maxLength={19}
      validate={isValidByLuhn}
    />
  );
}

export function CardMonthElement(props: FieldProps) {
  return (
    <FieldInput
      {...props}
      inputMode="numeric"
      autoComplete="cc-exp-month"
      maxLength={2}
      validate={isValidMonth}
    />
  );
}

export function CardYearElement(props: FieldProps) {
  return (
    <FieldInput
      {...props}
      inputMode="numeric"
      autoComplete="cc-exp-year"
      maxLength={2}
      validate={isValidYear}
    />
  );
}

export function CardCvvElement(props: FieldProps) {
  return (
    <FieldInput
      {...props}
      inputMode="numeric"
      autoComplete="cc-csc"
      maxLength={4}
      validate={isValidCvv}
    />
  );
}
