"use client";

import { Fragment, startTransition, useId, useState } from "react";
import Link from "next/link";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { NewsletterCard } from "@/components/NewsletterCard/NewsletterCard";
import { NewsletterForm } from "@/components/NewsletterForm/NewsletterForm";
import type { NewsletterPromoItem } from "@/components/NewsletterPromo/NewsletterPromo";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import type { SectionHeaderHeadingTag } from "@/components/SectionHeader/SectionHeader";
import { cn } from "@/lib/cn";

export type NewsletterPromoVariant = "default" | "compact" | "medium";

type NewsletterPromoInteractiveProps = Readonly<{
  defaultEmail?: string;
  headingAs?: SectionHeaderHeadingTag;
  label: string;
  newsletters: readonly NewsletterPromoItem[];
  onSubscribe: (
    email: string,
    selectedIds: string[],
  ) => Promise<boolean> | void;
  variant?: NewsletterPromoVariant;
  viewAllHref?: string;
  className?: string;
}>;

const newsletterPromoCardColumnClassName = cn(
  "col-span-12 lg:col-span-6 xl:col-span-3",
);

export const NewsletterPromoInteractive = ({
  defaultEmail,
  headingAs = "h2",
  label,
  newsletters,
  onSubscribe,
  variant = "default",
  viewAllHref,
  className,
}: NewsletterPromoInteractiveProps) => {
  const headingId = useId();
  const { t } = useT("newsletter");
  const [selectedIds, setSelectedIds] = useState<string[]>(
    newsletters.map((n) => n.id),
  );
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSelectionChange = (id: string, selected: boolean) => {
    setSelectedIds((prev) =>
      selected ? [...prev, id] : prev.filter((prevId) => prevId !== id),
    );
  };

  const handleSubscribe = (email: string) => {
    const outcome = onSubscribe(email, selectedIds);
    // A void-returning caller owns its own feedback (e.g. the optimistic
    // subscription state hiding the package), so the form stays idle.
    if (outcome === undefined) {
      return;
    }
    startTransition(async () => {
      try {
        const subscribed = await outcome;
        setStatus(subscribed ? "success" : "error");
      } catch {
        setStatus("error");
      }
    });
  };

  const isCompact = variant === "compact";
  const isMedium = variant === "medium";
  const formSize = isCompact || isMedium ? "compact" : "default";
  const matchCardHeight = variant === "default";

  return (
    <section aria-labelledby={headingId} className={className}>
      <div className="mb-8 flex items-center justify-between lg:mb-6">
        <SectionHeader
          headingAs={headingAs}
          headingId={headingId}
          label={label}
          size="md"
        />
        {viewAllHref ? (
          <Button asChild className="shrink-0" size="sm" variant="tertiary">
            <Link href={viewAllHref}>{t("viewAll")}</Link>
          </Button>
        ) : null}
      </div>
      <div className="grid-standard">
        {newsletters.map((newsletter) => {
          const isSelected = selectedIds.includes(newsletter.id);
          const handleChange = (selected: boolean) =>
            handleSelectionChange(newsletter.id, selected);

          if (isCompact) {
            return (
              <NewsletterCard
                key={newsletter.id}
                className={newsletterPromoCardColumnClassName}
                description={newsletter.description}
                frequencyLabel={newsletter.frequency}
                image={newsletter.image}
                onSelectedChange={handleChange}
                selected={isSelected}
                size="sm"
                title={newsletter.title}
              />
            );
          }

          if (isMedium) {
            return (
              <NewsletterCard
                key={newsletter.id}
                className={newsletterPromoCardColumnClassName}
                description={newsletter.description}
                frequencyLabel={newsletter.frequency}
                image={newsletter.image}
                onSelectedChange={handleChange}
                selected={isSelected}
                size="md"
                title={newsletter.title}
              />
            );
          }

          return (
            <Fragment key={newsletter.id}>
              <NewsletterCard
                className="col-span-12 lg:hidden"
                description={newsletter.description}
                frequencyLabel={newsletter.frequency}
                image={newsletter.image}
                onSelectedChange={handleChange}
                selected={isSelected}
                size="md"
                title={newsletter.title}
              />
              <NewsletterCard
                className="hidden lg:col-span-6 lg:flex xl:col-span-3"
                description={newsletter.description}
                frequencyLabel={newsletter.frequency}
                image={newsletter.image}
                onSelectedChange={handleChange}
                selected={isSelected}
                size="lg"
                title={newsletter.title}
              />
            </Fragment>
          );
        })}
        <div
          className={cn(
            "col-span-12 flex flex-col gap-2 lg:col-span-6 xl:col-span-3",
            matchCardHeight && "lg:h-full lg:min-h-0 lg:self-stretch",
          )}
        >
          <NewsletterForm
            className={cn(
              "w-full",
              matchCardHeight && "lg:h-full lg:min-h-0 lg:flex-1",
            )}
            defaultEmail={defaultEmail}
            fillHeight={matchCardHeight}
            onSubscribe={handleSubscribe}
            selectedCount={selectedIds.length}
            size={formSize}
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
      </div>
    </section>
  );
};

NewsletterPromoInteractive.displayName = "NewsletterPromoInteractive";
