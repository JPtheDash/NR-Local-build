import { cn } from "@/lib/cn";

/**
 * Title link that doubles as the whole card's click target. The `after` overlay
 * fills the card's nearest `relative` ancestor, and `after:z-1` keeps it above
 * sibling `relative` media frames that would otherwise paint over it.
 */
export const wholeCardLinkClassName = cn(
  "rounded-base",
  "focus-visible:outline-2 focus-visible:outline-offset-2",
  "focus-visible:outline-border-focus-outer",
  "after:absolute after:inset-0 after:z-1 after:content-['']",
);
