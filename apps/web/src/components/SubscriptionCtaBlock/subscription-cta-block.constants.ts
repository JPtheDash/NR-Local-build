export const subscriptionCtaImageWidths = {
  medium: 172,
  small: 122,
} as const;

export const subscriptionCtaImageMaxSize = {
  maxWidth: subscriptionCtaImageWidths.medium * 2,
  maxHeight: subscriptionCtaImageWidths.medium * 4,
} as const;

export type SubscriptionCtaBlockSize = keyof typeof subscriptionCtaImageWidths;
