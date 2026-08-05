"use client";

import { startTransition, useState } from "react";
import { useT } from "next-i18next/client";

import type { NewsletterId } from "@nr/shared/newsletter-ids";

import { NewsletterForm } from "@/components/NewsletterForm/NewsletterForm";
import type { NewsletterFormProps } from "@/components/NewsletterForm/NewsletterForm";
import { cn } from "@/lib/cn";

type SubscribeStatus = "idle" | "success" | "error";

export type NewsletterSubscribeFormProps = Readonly<
  Omit<NewsletterFormProps, "onSubscribe" | "subscribeStatus"> & {
    /**
     * The newsletter's "Newsletter ID" — the closed-set field a subscription is
     * keyed on, never the newsletter document's `_id`.
     */
    newsletterId: NewsletterId;
  }
>;

/**
 * NewsletterForm wired to the public email-capture endpoint. Works for
 * anonymous visitors and signed-in users alike — the subscription is keyed by
 * the submitted email, and the anon cookie is attributed server-side.
 */
export const NewsletterSubscribeForm = ({
  newsletterId,
  className,
  ...formProps
}: NewsletterSubscribeFormProps) => {
  const { t } = useT("newsletter");
  const [status, setStatus] = useState<SubscribeStatus>("idle");

  const subscribe = (email: string) => {
    startTransition(async () => {
      try {
        const response = await fetch("/api/newsletter-subscriptions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, newsletterId }),
        });
        setStatus(response.ok ? "success" : "error");
      } catch {
        setStatus("error");
      }
    });
  };

  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      {/* Passthrough wrapper: intentionally exposes NewsletterForm's interface. */}
      <NewsletterForm
        {...formProps}
        onSubscribe={subscribe}
        subscribeStatus={status === "success" ? "success" : "idle"}
      />
      {status === "error" ? (
        <p
          className="body-xs-regular text-text-base-secondary m-0"
          role="alert"
        >
          {t("subscribeError")}
        </p>
      ) : null}
    </div>
  );
};

NewsletterSubscribeForm.displayName = "NewsletterSubscribeForm";
