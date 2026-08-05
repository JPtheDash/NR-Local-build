import type { ComponentProps } from "react";

import type { NewsletterCardImage } from "@/components/NewsletterCard/NewsletterCardMedia";
import type { NewsletterCardSelectControlVariant } from "@/components/NewsletterCard/NewsletterCardSelectControl";
import type { NewsletterCardSize } from "@/components/NewsletterCard/newsletter-card-variants";

export type NewsletterCardVariant = "default" | "email";

export type NewsletterSubscribeStatus = "idle" | "success";

export type NewsletterCardProps = Readonly<
  Omit<ComponentProps<"article">, "title"> & {
    title: string;
    description?: string;
    frequencyLabel: string;
    disclaimer?: string;
    variant?: NewsletterCardVariant;
    size?: NewsletterCardSize;
    image?: NewsletterCardImage;
    selected?: boolean;
    defaultSelected?: boolean;
    onSelectedChange?: (selected: boolean) => void;
    showSelectControl?: boolean;
    /** `circular` (checkmark) by default; `circular-add` (plus/minus) per Figma `18624:10865`. */
    selectControlVariant?: NewsletterCardSelectControlVariant;
    email?: string;
    defaultEmail?: string;
    onEmailChange?: (email: string) => void;
    emailLabel?: string;
    emailPlaceholder?: string;
    subscribeLabel?: string;
    onSubscribe?: (email: string) => void;
    subscribeStatus?: NewsletterSubscribeStatus;
    successMessage?: string;
  }
>;
