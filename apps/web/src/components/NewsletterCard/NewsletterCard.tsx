"use client";

import { useT } from "next-i18next/client";
import { useState } from "react";
import type { SubmitEvent } from "react";

import { Button } from "@/components/Button/Button";
import { NewsletterCardLayout } from "@/components/NewsletterCard/NewsletterCardLayouts";
import type { NewsletterCardSelectControlVariant } from "@/components/NewsletterCard/NewsletterCardSelectControl";
import type {
  NewsletterCardProps,
  NewsletterSubscribeStatus,
} from "@/components/NewsletterCard/NewsletterCard.types";
import {
  newsletterCardContentVariants,
  newsletterCardShellVariants,
  newsletterCardTypingRingClassName,
} from "@/components/NewsletterCard/newsletter-card-variants";
import type { NewsletterCardSize } from "@/components/NewsletterCard/newsletter-card-variants";
import type { NewsletterCardImage } from "@/components/NewsletterCard/NewsletterCardMedia";
import { Input } from "@/components/ui/input/input";
import { cn } from "@/lib/cn";

type NewsletterCardSubscriptionFormProps = Readonly<{
  emailLabel: string;
  emailPlaceholder: string;
  subscribeLabel: string;
  email?: string;
  defaultEmail?: string;
  onEmailChange?: (email: string) => void;
  onSubscribe?: (email: string) => void;
  isSuccess: boolean;
  successMessage: string;
  onTypingChange?: (isTyping: boolean) => void;
}>;

const NewsletterCardSubscriptionForm = ({
  emailLabel,
  emailPlaceholder,
  subscribeLabel,
  email: emailProp,
  defaultEmail = "",
  onEmailChange,
  onSubscribe,
  isSuccess,
  successMessage,
  onTypingChange,
}: NewsletterCardSubscriptionFormProps) => {
  const [uncontrolledEmail, setUncontrolledEmail] = useState(defaultEmail);
  const email = emailProp ?? uncontrolledEmail;

  const setEmail = (next: string) => {
    onEmailChange?.(next);
    if (emailProp === undefined) {
      setUncontrolledEmail(next);
    }
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSuccess || email.trim().length === 0) {
      return;
    }
    onSubscribe?.(email);
  };

  return (
    <form
      className="flex w-full max-w-full min-w-0 flex-col gap-2"
      data-testid="newsletter-subscription-form"
      onSubmit={handleSubmit}
    >
      <Input
        autoComplete="email"
        description={isSuccess ? successMessage : undefined}
        label={emailLabel}
        name="email"
        onBlur={() => onTypingChange?.(false)}
        onChange={(event) => setEmail(event.target.value)}
        onFocus={() => onTypingChange?.(true)}
        placeholder={emailPlaceholder}
        readOnly={isSuccess}
        required
        showAppendIcon={false}
        showClearButton={false}
        status={isSuccess ? "success" : "default"}
        type="email"
        value={email}
      />
      {isSuccess ? null : (
        <Button fullWidth size="lg" type="submit" variant="primary">
          {subscribeLabel}
        </Button>
      )}
    </form>
  );
};

type NewsletterCardBodyProps = Readonly<{
  title: string;
  description?: string;
  disclaimer?: string;
  frequencyLabel: string;
  size: NewsletterCardSize;
  image?: NewsletterCardImage;
  variant: NonNullable<NewsletterCardProps["variant"]>;
  selectedProp?: boolean;
  defaultSelected: boolean;
  onSelectedChange?: (selected: boolean) => void;
  showSelectControl: boolean;
  selectControlVariant: NewsletterCardSelectControlVariant;
  emailProp?: string;
  defaultEmail: string;
  onEmailChange?: (email: string) => void;
  emailLabel: string;
  emailPlaceholder: string;
  subscribeLabel: string;
  onSubscribe?: (email: string) => void;
  subscribeStatusProp?: NewsletterSubscribeStatus;
  successMessage: string;
  onTypingChange: (isTyping: boolean) => void;
}>;

const NewsletterCardBody = ({
  title,
  description,
  disclaimer,
  frequencyLabel,
  size,
  image,
  variant,
  selectedProp,
  defaultSelected,
  onSelectedChange,
  showSelectControl,
  selectControlVariant,
  emailProp,
  defaultEmail,
  onEmailChange,
  emailLabel,
  emailPlaceholder,
  subscribeLabel,
  onSubscribe,
  subscribeStatusProp,
  successMessage,
  onTypingChange,
}: NewsletterCardBodyProps) => {
  const [internalSubscribeStatus, setInternalSubscribeStatus] =
    useState<NewsletterSubscribeStatus>("idle");
  const [uncontrolledSelected, setUncontrolledSelected] =
    useState(defaultSelected);

  const selected = selectedProp ?? uncontrolledSelected;

  const setSelected = (next: boolean) => {
    onSelectedChange?.(next);
    if (selectedProp === undefined) {
      setUncontrolledSelected(next);
    }
  };

  const subscribeStatus = subscribeStatusProp ?? internalSubscribeStatus;
  const isSuccess = subscribeStatus === "success";
  const isEmailVariant = variant === "email";
  const showForm = isEmailVariant && selected;

  const handleSubscribe = (email: string) => {
    onSubscribe?.(email);
    if (subscribeStatusProp === undefined) {
      setInternalSubscribeStatus("success");
    }
  };

  const formSlot = showForm ? (
    <NewsletterCardSubscriptionForm
      defaultEmail={defaultEmail}
      email={emailProp}
      emailLabel={emailLabel}
      emailPlaceholder={emailPlaceholder}
      isSuccess={isSuccess}
      onEmailChange={onEmailChange}
      onSubscribe={handleSubscribe}
      onTypingChange={onTypingChange}
      subscribeLabel={subscribeLabel}
      successMessage={successMessage}
    />
  ) : undefined;

  const layoutProps = {
    description,
    disclaimer,
    frequencyLabel,
    image,
    onSelectedChange: setSelected,
    selectControlVariant,
    selectDisabled: isSuccess,
    selected,
    showSelectControl,
    size,
    title,
  };

  const selectableLayout = (
    <NewsletterCardLayout {...layoutProps} formSlot={undefined} />
  );

  return (
    <div className={newsletterCardContentVariants({ size })}>
      {selectableLayout}

      {formSlot}
    </div>
  );
};

export const NewsletterCard = ({
  ref,
  frequencyLabel,
  title,
  description,
  disclaimer,
  variant = "default",
  size = "lg",
  image,
  selected: selectedProp,
  defaultSelected = false,
  onSelectedChange,
  showSelectControl = true,
  selectControlVariant = "circular",
  email: emailProp,
  defaultEmail = "",
  onEmailChange,
  emailLabel = "Email",
  emailPlaceholder = "you@example.com",
  subscribeLabel = "Subscribe",
  onSubscribe,
  subscribeStatus: subscribeStatusProp,
  successMessage: successMessageProp,
  className,
  ...rest
}: NewsletterCardProps) => {
  const [isTyping, setIsTyping] = useState(false);
  const { t } = useT("newsletter-card");
  const successMessage = successMessageProp ?? t("successMessage");

  return (
    <article
      ref={ref}
      className={cn(
        newsletterCardShellVariants({ size }),
        isTyping && newsletterCardTypingRingClassName,
        className,
      )}
      data-testid="newsletter-card"
      {...rest}
    >
      <NewsletterCardBody
        defaultEmail={defaultEmail}
        defaultSelected={defaultSelected}
        description={description}
        disclaimer={disclaimer}
        emailLabel={emailLabel}
        emailPlaceholder={emailPlaceholder}
        emailProp={emailProp}
        frequencyLabel={frequencyLabel}
        image={image}
        onEmailChange={onEmailChange}
        onSelectedChange={onSelectedChange}
        onSubscribe={onSubscribe}
        onTypingChange={setIsTyping}
        selectedProp={selectedProp}
        selectControlVariant={selectControlVariant}
        showSelectControl={showSelectControl}
        size={size}
        subscribeLabel={subscribeLabel}
        subscribeStatusProp={subscribeStatusProp}
        successMessage={successMessage}
        title={title}
        variant={variant}
      />
    </article>
  );
};

NewsletterCard.displayName = "NewsletterCard";
