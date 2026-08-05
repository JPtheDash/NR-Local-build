"use client";

import type { ComponentProps } from "react";

import Link from "next/link";

import { cn } from "@/lib/cn";
import { TransLink } from "@/lib/i18n/utils";

export type BylineAuthor = Readonly<{
  _id: string;
  firstName?: string;
  lastName?: string;
  name: string;
  /** Author page URL; authors without one render as plain text. */
  href?: string;
}>;

type BylineProps = Readonly<
  Omit<ComponentProps<"p">, "children"> & {
    intro?: string;
    authors: BylineAuthor[];
    renderLinks?: boolean;
  }
>;

const authorLinkClassName = cn(
  "hover:underline hover:decoration-border-link-underline-default hover:decoration-2 hover:underline-offset-4",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--colors-border-focus-outer)",
);

const AuthorLink = ({ data }: { data: BylineAuthor }) => {
  if (!data.href) {
    return <>{data.name}</>;
  }
  return (
    <Link href={data.href} className={authorLinkClassName}>
      {data.name}
    </Link>
  );
};

const AuthorText = ({ data }: { data: BylineAuthor }) => data.name;

export const Byline = ({
  intro,
  authors,
  className,
  renderLinks = true,
  ...rest
}: BylineProps) => {
  if (authors.length === 0) {
    return null;
  }

  // This paragraph must stay out of flex layout, for two separate reasons.
  // Baseline (NR-234): the intro (Tiempos Text, italic) and the author names
  // (Monument Grotesk) share a font size and line height but not font metrics,
  // so their baselines sit at different offsets inside an identical box. Inline
  // layout aligns them on a common baseline by definition; a flex parent aligns
  // the boxes instead and the baselines drift apart.
  // Separators: flex items are blockified, which strips the leading/trailing
  // spaces inside the "," and " and " separators and shrinks every name to
  // min-content, wrapping each one into its own column.
  // Callers that need the byline centred must use text-center, not justify-*.
  return (
    <p className={cn("label-sm-regular", className)} {...rest}>
      {intro ? (
        <>
          <span className="body-xs-regular-italic">{intro}</span>{" "}
        </>
      ) : null}
      <TransLink
        objects={authors}
        wrapperComponent={renderLinks ? AuthorLink : AuthorText}
      />
    </p>
  );
};

Byline.displayName = "Byline";
