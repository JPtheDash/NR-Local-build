import type { Ref } from "react";

import { MailIcon } from "@/components/icons/mail";
import { Input } from "@/components/ui/input/input";
import { isValidEmail } from "@/components/InviteFriends/invite-email-utils";

const inviteFriendFieldName = (index: number) => `invite-friend-${index}`;

export type InviteEmailInputProps = Readonly<{
  index: number;
  email: string;
  isTouched: boolean;
  hasServerError?: boolean;
  label: string;
  placeholder: string;
  clearLabel: string;
  errorText: string;
  onClear: () => void;
  onChange: (value: string) => void;
  onBlur: () => void;
  ref?: Ref<HTMLInputElement>;
}>;

export const InviteEmailInput = ({
  index,
  email,
  isTouched,
  hasServerError = false,
  label,
  placeholder,
  clearLabel,
  errorText,
  onClear,
  onChange,
  onBlur,
  ref,
}: InviteEmailInputProps) => {
  const isInvalid =
    hasServerError ||
    (isTouched && email.trim() !== "" && !isValidEmail(email));
  const fieldName = inviteFriendFieldName(index);

  return (
    <Input
      ref={ref}
      id={fieldName}
      name={fieldName}
      aria-label={label}
      type="text"
      autoComplete="one-time-code"
      placeholder={placeholder}
      value={email}
      status={isInvalid ? "error" : "default"}
      description={isInvalid ? errorText : undefined}
      appendIcon={<MailIcon />}
      showClearButton
      clearLabel={clearLabel}
      onClear={onClear}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
    />
  );
};

InviteEmailInput.displayName = "InviteEmailInput";
