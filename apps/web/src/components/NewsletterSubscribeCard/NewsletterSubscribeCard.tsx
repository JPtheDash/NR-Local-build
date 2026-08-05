"use client";

import { startTransition, useState } from "react";

import { NewsletterCard } from "@/components/NewsletterCard/NewsletterCard";
import type {
  NewsletterCardProps,
  NewsletterSubscribeStatus,
} from "@/components/NewsletterCard/NewsletterCard.types";
import { postNewsletterSubscription } from "@/lib/newsletters/post-newsletter-subscription";

export type NewsletterSubscribeCardProps = Readonly<
  Omit<NewsletterCardProps, "onSubscribe" | "subscribeStatus"> & {
    newsletterId: string;
  }
>;

/**
 * NewsletterCard wired to the public email-capture endpoint. Works for
 * anonymous visitors and signed-in users alike — the subscription is keyed by
 * the submitted email, and the anon cookie is attributed server-side.
 */
export const NewsletterSubscribeCard = ({
  newsletterId,
  ...cardProps
}: NewsletterSubscribeCardProps) => {
  const [status, setStatus] = useState<NewsletterSubscribeStatus>("idle");

  const subscribe = (email: string) => {
    startTransition(async () => {
      if (await postNewsletterSubscription(email, newsletterId)) {
        setStatus("success");
      }
    });
  };

  return (
    // Passthrough wrapper: intentionally exposes NewsletterCard's interface.
    <NewsletterCard
      {...cardProps}
      onSubscribe={subscribe}
      subscribeStatus={status}
    />
  );
};

NewsletterSubscribeCard.displayName = "NewsletterSubscribeCard";
