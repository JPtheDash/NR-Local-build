"use client";

import { useT } from "next-i18next/client";
import { useReducer } from "react";

import { Button } from "@/components/Button/Button";
import { NewsletterCard } from "@/components/NewsletterCard/NewsletterCard";
import type { NewsletterCardImage } from "@/components/NewsletterCard/NewsletterCardMedia";
import { cn } from "@/lib/cn";

export type RecommendedNewsletterItem = Readonly<{
  id: string;
  title: string;
  frequencyLabel: string;
  image?: NewsletterCardImage;
}>;

export type RecommendedNewslettersProps = Readonly<{
  newsletters: RecommendedNewsletterItem[];
  onSubscribe?: (ids: string[]) => void;
  onSkip?: () => void;
  className?: string;
}>;

type State = Readonly<{
  selectedIds: ReadonlySet<string>;
  showValidationError: boolean;
}>;

type Action = { type: "toggle"; id: string } | { type: "showError" };

const initialState: State = {
  selectedIds: new Set(),
  showValidationError: false,
};

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "toggle": {
      const next = new Set(state.selectedIds);
      if (next.has(action.id)) {
        next.delete(action.id);
      } else {
        next.add(action.id);
      }
      return { selectedIds: next, showValidationError: false };
    }
    case "showError":
      return { ...state, showValidationError: true };
  }
};

export const RecommendedNewsletters = ({
  newsletters,
  onSubscribe,
  onSkip,
  className,
}: RecommendedNewslettersProps) => {
  const { t } = useT("recommended-newsletter");
  const [state, dispatch] = useReducer(reducer, initialState);

  const errorId = "recommended-newsletter-error";

  const handleSubscribe = () => {
    if (state.selectedIds.size === 0) {
      dispatch({ type: "showError" });
      return;
    }
    onSubscribe?.([...state.selectedIds]);
  };

  return (
    <section
      aria-labelledby="recommended-newsletters-heading"
      className={cn("flex flex-col gap-6", className)}
    >
      <div className="flex flex-col gap-2">
        <h2
          id="recommended-newsletters-heading"
          className="heading-md-regular themelight text-text-base-primary"
        >
          {t("heading")}
        </h2>

        {state.showValidationError && (
          <p
            id={errorId}
            role="alert"
            className="body-xs-regular text-text-base-destructive"
          >
            {t("validationError")}
          </p>
        )}
      </div>

      <div
        role="group"
        aria-labelledby="recommended-newsletters-heading"
        className="flex flex-col gap-2"
      >
        {newsletters.map((newsletter) => (
          <NewsletterCard
            key={newsletter.id}
            title={newsletter.title}
            frequencyLabel={newsletter.frequencyLabel}
            image={newsletter.image}
            variant="default"
            size="sm"
            selectControlVariant="circular-add"
            selected={state.selectedIds.has(newsletter.id)}
            onSelectedChange={() =>
              dispatch({ type: "toggle", id: newsletter.id })
            }
          />
        ))}
      </div>

      <div className="flex flex-col items-center gap-2">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={handleSubscribe}
          aria-describedby={state.showValidationError ? errorId : undefined}
        >
          {t("signUpButton")}
        </Button>
        <Button variant="tertiary" size="sm" onClick={onSkip}>
          {t("skipButton")}
        </Button>
      </div>
    </section>
  );
};
