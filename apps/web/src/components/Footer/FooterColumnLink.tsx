import Link from "next/link";

import type { FooterLink } from "@/components/Footer/Footer.types";
import { getExternalLinkProps } from "@/lib/link/external-link";
import { urlFor } from "@/sanity/image-url";

export type FooterColumnLinkProps = Readonly<{
  link: FooterLink;
}>;

export const FooterColumnLink = ({ link }: FooterColumnLinkProps) => {
  const imageSrc = link.image == null ? "" : urlFor(link.image).url();

  if (imageSrc.length === 0) {
    return (
      <Link
        className="body-sm-regular focus-ring inline-flex self-start hover:underline"
        href={link.href}
        {...getExternalLinkProps(link.href, link.openInNewTab)}
      >
        {link.label}
      </Link>
    );
  }

  return (
    <Link
      aria-label={link.label}
      className="focus-ring flex items-center"
      href={link.href}
      {...getExternalLinkProps(link.href, link.openInNewTab)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- series wordmarks from the CMS must never be cropped or blurred */}
      <img
        alt={link.label}
        className="size-auto max-h-4.5 max-w-full shrink-0 object-contain object-left"
        src={imageSrc}
      />
    </Link>
  );
};
