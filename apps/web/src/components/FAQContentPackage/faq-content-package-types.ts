import type { ReactNode } from "react";

export type FAQItem = Readonly<{
  /** Stable key for list rendering — the Sanity `_key`. */
  id: string;
  question: string;
  /** Pre-rendered answer body (e.g. portable text output). */
  answer: ReactNode;
}>;

export type FAQContact = Readonly<{
  heading: string;
  email?: string;
  phone?: string;
  helpCenter?: Readonly<{ label: string; href: string }>;
}>;

export type FAQContentPackageProps = Readonly<{
  title: string;
  contact: FAQContact;
  items: readonly FAQItem[];
  topSpacing?: boolean;
  className?: string;
}>;
