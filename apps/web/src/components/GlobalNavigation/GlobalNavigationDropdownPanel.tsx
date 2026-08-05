import type { SanityImageSource } from "@sanity/image-url";
import Link from "next/link";

import type { MenuItem } from "@/components/GlobalNavigation/GlobalNavigation.types";
import { isCurrentNavigationPath } from "@/components/GlobalNavigation/global-navigation-utils";
import { getExternalLinkProps } from "@/lib/link/external-link";
import { cn } from "@/lib/cn";
import { urlFor } from "@/sanity/image-url";
import { Separator } from "@/components/ui/separator/separator";

type GlobalNavigationDropdownPanelProps = Readonly<{
  links: MenuItem[];
  currentPath?: string;
  className?: string;
}>;

type GlobalNavigationDropdownLinkProps = Readonly<{
  label: string;
  href: string;
  ariaCurrentPage?: boolean;
  openInNewTab?: boolean;
}>;

export function GlobalNavigationDropdownLink({
  label,
  href,
  ariaCurrentPage = false,
  openInNewTab = false,
}: GlobalNavigationDropdownLinkProps) {
  return (
    <Link
      aria-current={ariaCurrentPage ? "page" : undefined}
      className="body-sm-regular text-text-navigation-base-default border-border-navigation-default hover:border-border-navigation-hover hover:text-text-navigation-base-hover focus-ring inline-flex self-start border-b border-solid py-0.5 whitespace-nowrap"
      href={href}
      {...getExternalLinkProps(href, openInNewTab)}
    >
      {label}
    </Link>
  );
}

type GlobalNavigationImageLinkProps = Readonly<{
  label: string;
  href: string;
  image: SanityImageSource;
  imageAlt?: string;
  openInNewTab?: boolean;
}>;

export function GlobalNavigationImageLink({
  label,
  href,
  image,
  imageAlt,
  openInNewTab = false,
}: GlobalNavigationImageLinkProps) {
  const src = urlFor(image).url();
  const alt = imageAlt ?? label;

  if (src.length === 0) {
    return (
      <GlobalNavigationDropdownLink
        href={href}
        label={label}
        openInNewTab={openInNewTab}
      />
    );
  }

  /* eslint-disable @next/next/no-img-element -- logos from CMS should never be cropped or blurred */
  return (
    <Link
      aria-label={alt}
      className="focus-ring inline-flex shrink-0 items-center self-start"
      href={href}
      {...getExternalLinkProps(href, openInNewTab)}
    >
      <img
        alt={alt}
        className="size-auto max-h-4 max-w-full shrink-0 object-contain object-left"
        src={src}
      />
    </Link>
  );
}

export function GlobalNavigationLargeTextLink({
  label,
  href,
  openInNewTab = false,
}: Readonly<{
  label: string;
  href: string;
  openInNewTab?: boolean;
}>) {
  return (
    <Link
      className="heading-xs-regular text-text-navigation-base-default border-border-navigation-default hover:border-border-navigation-hover hover:text-text-navigation-base-hover focus-ring inline-flex shrink-0 self-start border-b border-solid py-0.5"
      href={href}
      {...getExternalLinkProps(href, openInNewTab)}
    >
      {label}
    </Link>
  );
}

export function GlobalNavigationDropdownPanel({
  links,
  currentPath,
  className,
}: GlobalNavigationDropdownPanelProps) {
  if (links.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        "bg-bg-base-tertiary rounded-base flex w-max min-w-75 flex-col gap-4 p-6 drop-shadow-[0px_25px_25px_var(--box-shadow-2xl)]",
        className,
      )}
    >
      {links.map((link, index) => (
        <div className="flex flex-col gap-4" key={`${link.href}-${link.label}`}>
          <GlobalNavigationDropdownLink
            ariaCurrentPage={isCurrentNavigationPath(link.href, currentPath)}
            href={link.href}
            label={link.label}
            openInNewTab={link.openInNewTab}
          />
          {index < links.length - 1 && <Separator orientation="horizontal" />}
        </div>
      ))}
    </div>
  );
}
