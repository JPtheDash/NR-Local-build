import Link from "next/link";

import { cn } from "@/lib/cn";

const FALLBACK_LINK_CLASSNAME = cn(
  "my-8 inline-block text-text-link-underline-base-default underline",
  "hover:text-text-link-underline-base-hover",
  "active:text-text-link-underline-base-active",
  "visited:text-text-link-underline-base-visited",
);

type EmbedFallbackLinkProps = Readonly<{
  href: string;
  label: string;
}>;

export const EmbedFallbackLink = ({ href, label }: EmbedFallbackLinkProps) => (
  <Link
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={FALLBACK_LINK_CLASSNAME}
  >
    {label}
  </Link>
);
