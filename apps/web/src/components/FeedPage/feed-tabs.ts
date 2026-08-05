export const FEED_TABS = ["feed", "latest", "saved", "manage"] as const;

export type FeedTab = (typeof FEED_TABS)[number];
