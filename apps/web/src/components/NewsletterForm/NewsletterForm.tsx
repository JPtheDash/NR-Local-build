"use client";

import { useId, useState } from "react";
import type { SubmitEvent } from "react";
import { useT } from "next-i18next/client";

import type { TFunction } from "i18next";

import { Button } from "@/components/Button/Button";
import {
  newsletterFormCompactActiveShellClassName,
  newsletterFormCompactRowClassName,
  newsletterFormCompactSubscribedShellClassName,
  newsletterFormCopyVariants,
  newsletterFormDefaultActiveShellClassName,
  newsletterFormDefaultSubscribedShellClassName,
  newsletterFormDefaultSectionClassName,
  newsletterFormDisclaimerClassName,
  newsletterFormFieldRowClassName,
  newsletterFormHeadingClassName,
  newsletterFormInlineActiveShellClassName,
  newsletterFormInlineRowClassName,
  newsletterFormInlineSubscribedShellClassName,
  newsletterFormSelectionClassName,
  newsletterFormShellClassName,
  newsletterFormSuccessBodyClassName,
  newsletterFormSuccessHeadingClassName,
} from "@/components/NewsletterForm/newsletter-form-variants";
import type { NewsletterFormSize } from "@/components/NewsletterForm/newsletter-form-variants";
import { Input } from "@/components/ui/input/input";
import { cn } from "@/lib/cn";

export type NewsletterFormSubscribeStatus = "idle" | "success";

export type NewsletterFormProps = Readonly<{
  size?: NewsletterFormSize;
  selectedCount?: number;
  heading?: string;
  selectionLabel?: string;
  disclaimer?: string;
  successHeading?: string;
  successMessage?: string;
  compactSuccessMessage?: string;
  emailLabel?: string;
  emailPlaceholder?: string;
  subscribeLabel?: string;
  email?: string;
  defaultEmail?: string;
  onEmailChange?: (email: string) => void;
  onSubscribe?: (email: string) => void;
  subscribeStatus?: NewsletterFormSubscribeStatus;
  /** Stretch to fill a parent grid row so justify-between gaps grow with sibling cards. */
  fillHeight?: boolean;
  className?: string;
}>;

const resolveNewsletterFormCopy = (
  props: NewsletterFormProps,
  t: TFunction<"newsletter">,
) => ({
  heading: props.heading ?? t("heading"),
  selectionLabel:
    props.selectionLabel ??
    t("selectionLabel", { count: props.selectedCount ?? 1 }),
  disclaimer: props.disclaimer ?? t("disclaimer"),
  successHeading: props.successHeading ?? t("successHeading"),
  successMessage: props.successMessage ?? t("successMessage"),
  compactSuccessMessage:
    props.compactSuccessMessage ?? t("compactSuccessMessage"),
  emailLabel: props.emailLabel ?? t("emailLabel"),
  emailPlaceholder: props.emailPlaceholder ?? t("emailPlaceholder"),
  subscribeLabel: props.subscribeLabel ?? t("subscribeLabel"),
});

const resolveShellClassName = (
  size: NewsletterFormSize,
  isSubscribed: boolean,
) => {
  if (size === "default") {
    return isSubscribed
      ? newsletterFormDefaultSubscribedShellClassName
      : newsletterFormDefaultActiveShellClassName;
  }

  if (size === "inline") {
    return isSubscribed
      ? newsletterFormInlineSubscribedShellClassName
      : newsletterFormInlineActiveShellClassName;
  }

  return isSubscribed
    ? newsletterFormCompactSubscribedShellClassName
    : newsletterFormCompactActiveShellClassName;
};

type NewsletterFormSubscribedViewProps = Readonly<{
  size: NewsletterFormSize;
  successHeading: string;
  successMessage: string;
  compactSuccessMessage: string;
  fillHeight?: boolean;
  className?: string;
}>;

const NewsletterFormSubscribedView = ({
  size,
  successHeading,
  successMessage,
  compactSuccessMessage,
  fillHeight = false,
  className,
}: NewsletterFormSubscribedViewProps) => (
  <section
    aria-live="polite"
    className={cn(
      newsletterFormShellClassName,
      resolveShellClassName(size, true),
      fillHeight && size === "default" && "lg:h-full",
      className,
    )}
    data-testid="newsletter-form"
  >
    {size === "default" ? (
      <div className={newsletterFormCopyVariants({ size })}>
        <h2 className={newsletterFormSuccessHeadingClassName}>
          {successHeading}
        </h2>
        <p className={newsletterFormSuccessBodyClassName}>{successMessage}</p>
      </div>
    ) : (
      <p className={newsletterFormDisclaimerClassName}>
        {compactSuccessMessage}
      </p>
    )}
  </section>
);

type NewsletterFormActiveViewProps = Readonly<{
  size: NewsletterFormSize;
  formId: string;
  heading: string;
  selectionLabel: string;
  disclaimer: string;
  emailLabel: string;
  emailPlaceholder: string;
  subscribeLabel: string;
  email: string;
  onEmailChange: (email: string) => void;
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
  fillHeight?: boolean;
  className?: string;
}>;

const NewsletterFormActiveView = ({
  size,
  formId,
  heading,
  selectionLabel,
  disclaimer,
  emailLabel,
  emailPlaceholder,
  subscribeLabel,
  email,
  onEmailChange,
  onSubmit,
  fillHeight = false,
  className,
}: NewsletterFormActiveViewProps) => {
  // Inline places the disclaimer after the row instead, so the submit button
  // stays aligned with the input rather than with the bottom of the caption.
  const isInline = size === "inline";
  const emailInputForm = (
    <form className="w-full" id={formId} onSubmit={onSubmit}>
      <Input
        autoComplete="email"
        label={emailLabel}
        name="email"
        onChange={(event) => onEmailChange(event.target.value)}
        placeholder={emailPlaceholder}
        required
        showAppendIcon={false}
        showClearButton={false}
        type="email"
        value={email}
      />
    </form>
  );
  const disclaimerElement = isInline ? null : (
    <p className={newsletterFormDisclaimerClassName}>{disclaimer}</p>
  );
  const subscribeButton = (
    <Button
      className={size === "inline" ? "w-full lg:w-auto" : undefined}
      form={formId}
      fullWidth={size === "default"}
      size="lg"
      type="submit"
      variant="primary"
    >
      {subscribeLabel}
    </Button>
  );

  if (isInline) {
    return (
      <section
        className={cn(
          newsletterFormShellClassName,
          resolveShellClassName(size, false),
          className,
        )}
        data-testid="newsletter-form"
      >
        <div className={newsletterFormInlineRowClassName}>
          {emailInputForm}
          {subscribeButton}
        </div>
        <p className={newsletterFormDisclaimerClassName}>{disclaimer}</p>
      </section>
    );
  }

  return (
    <section
      className={cn(
        newsletterFormShellClassName,
        resolveShellClassName(size, false),
        fillHeight && size === "default" && "lg:h-full",
        className,
      )}
      data-testid="newsletter-form"
    >
      {size === "default" ? (
        <>
          <div
            className={cn(
              newsletterFormCopyVariants({ size }),
              newsletterFormDefaultSectionClassName,
            )}
          >
            <h2 className={newsletterFormHeadingClassName}>{heading}</h2>
            <p className={newsletterFormSelectionClassName}>{selectionLabel}</p>
          </div>
          <div
            className={cn(
              newsletterFormFieldRowClassName,
              newsletterFormDefaultSectionClassName,
            )}
          >
            {emailInputForm}
            {subscribeButton}
          </div>
          {disclaimerElement}
        </>
      ) : (
        <>
          {disclaimerElement}
          <div className={newsletterFormCompactRowClassName}>
            {emailInputForm}
            {subscribeButton}
          </div>
        </>
      )}
    </section>
  );
};

export const NewsletterForm = ({
  size = "default",
  selectedCount = 1,
  heading,
  selectionLabel,
  disclaimer,
  successHeading,
  successMessage,
  compactSuccessMessage,
  emailLabel,
  emailPlaceholder,
  subscribeLabel,
  email: emailProp,
  defaultEmail = "",
  onEmailChange,
  onSubscribe,
  subscribeStatus: subscribeStatusProp,
  fillHeight = false,
  className,
}: NewsletterFormProps) => {
  const { t } = useT("newsletter");
  const formId = useId();
  const [internalSubscribeStatus, setInternalSubscribeStatus] =
    useState<NewsletterFormSubscribeStatus>("idle");
  const [uncontrolledEmail, setUncontrolledEmail] = useState(defaultEmail);

  const subscribeStatus = subscribeStatusProp ?? internalSubscribeStatus;
  const isSubscribed = subscribeStatus === "success";
  const email = emailProp ?? uncontrolledEmail;
  const copy = resolveNewsletterFormCopy(
    {
      size,
      selectedCount,
      heading,
      selectionLabel,
      disclaimer,
      successHeading,
      successMessage,
      compactSuccessMessage,
      emailLabel,
      emailPlaceholder,
      subscribeLabel,
    },
    t,
  );

  const setEmail = (next: string) => {
    onEmailChange?.(next);
    if (emailProp === undefined) {
      setUncontrolledEmail(next);
    }
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (email.trim().length === 0) {
      return;
    }
    onSubscribe?.(email);
    if (subscribeStatusProp === undefined) {
      setInternalSubscribeStatus("success");
    }
  };

  if (isSubscribed) {
    return (
      <NewsletterFormSubscribedView
        className={className}
        compactSuccessMessage={copy.compactSuccessMessage}
        fillHeight={fillHeight}
        size={size}
        successHeading={copy.successHeading}
        successMessage={copy.successMessage}
      />
    );
  }

  return (
    <NewsletterFormActiveView
      className={className}
      disclaimer={copy.disclaimer}
      email={email}
      emailLabel={copy.emailLabel}
      emailPlaceholder={copy.emailPlaceholder}
      fillHeight={fillHeight}
      formId={formId}
      heading={copy.heading}
      onEmailChange={setEmail}
      onSubmit={handleSubmit}
      selectionLabel={copy.selectionLabel}
      size={size}
      subscribeLabel={copy.subscribeLabel}
    />
  );
};

NewsletterForm.displayName = "NewsletterForm";
