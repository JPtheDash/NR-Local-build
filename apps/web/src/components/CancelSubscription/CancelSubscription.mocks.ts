import type { CancelSubscriptionProps } from "@/components/CancelSubscription/CancelSubscription";

export const mockCancelReasons = [
  { value: "too-expensive", label: "Too expensive" },
  { value: "better-alternative", label: "Found a better alternative" },
  { value: "content-quality", label: "Content quality has declined" },
  { value: "not-reading", label: "Not reading enough" },
  { value: "financial-difficulty", label: "Temporary financial difficulty" },
  { value: "other", label: "Other" },
] as const;

export const mockRetentionOffers = [
  {
    id: "half-price",
    eyebrow: "Stay for half the price",
    headline: "$99",
    originalPrice: "$199",
    badge: "Best Deal",
    description:
      "Keep your annual subscription at $99/year — saving $100 for 12 months.",
    ctaLabel: "Claim this offer",
    ctaHref: "#claim-offer",
    ctaVariant: "promotional",
  },
  {
    id: "pause",
    eyebrow: "Take a break instead",
    headline: "Pause for free",
    description:
      "Pause your subscription for 1–3 months. No charges, no loss of history. Resume any time.",
    ctaLabel: "Pause subscription",
    ctaHref: "#pause-subscription",
    ctaVariant: "secondary",
  },
  {
    id: "monthly",
    eyebrow: "Switch to Digital Monthly",
    headline: "$14/mo",
    description:
      "Downgrade to our monthly plan at $14/month. Keep unlimited access with no long-term commitment.",
    ctaLabel: "Switch plan",
    ctaHref: "#switch-plan",
    ctaVariant: "secondary",
  },
] as const satisfies CancelSubscriptionProps["retentionOffers"];

export const mockLossOfAccessItems = [
  "Lorem ipsum dolor sit amet adipiscum elit",
  "Get expert tips and exclusive discounts",
  "Lorem ipsum dolor sit amet",
  "Lorem ipsum dolor sit amet adipiscum elit",
  "Get expert tips and exclusive discounts",
  "Lorem ipsum dolor sit amet",
] as const;

export const mockCancelSubscription: CancelSubscriptionProps = {
  reasons: mockCancelReasons,
  retentionOffers: mockRetentionOffers,
  lossOfAccessItems: mockLossOfAccessItems,
  continueCancelHref: "#continue-cancel",
  keepSubscriptionHref: "#keep-subscription",
};
