"use client";

import { useState } from "react";

import { CrossIcon } from "@/components/icons/cross";

type AlertProps = Readonly<{
  message: string;
  dismissLabel: string;
}>;

export const Alert = ({ message, dismissLabel }: AlertProps) => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) {
    return null;
  }

  return (
    <div className="bg-bg-alert-default-default flex items-center justify-center gap-3 px-5 py-2.5">
      <p className="body-md-regular text-text-alert-default-base-default min-w-0 flex-1 md:flex-none">
        {message}
      </p>
      <button
        type="button"
        aria-label={dismissLabel}
        className="text-text-alert-default-base-default shrink-0"
        onClick={() => setDismissed(true)}
      >
        <CrossIcon className="size-3" />
      </button>
    </div>
  );
};
