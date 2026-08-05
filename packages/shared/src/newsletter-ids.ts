/** The closed set of newsletter ids a subscription row can be keyed on. */
export const NEWSLETTER_IDS = [
  "corner",
  "weekly",
  "morning-jolt",
  "the-daily",
] as const;

export type NewsletterId = (typeof NEWSLETTER_IDS)[number];

const NEWSLETTER_ID_SET: ReadonlySet<string> = new Set(NEWSLETTER_IDS);

export const isKnownNewsletterId = (value: string): value is NewsletterId =>
  NEWSLETTER_ID_SET.has(value);
