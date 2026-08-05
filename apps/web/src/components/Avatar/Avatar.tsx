import { cva } from "class-variance-authority";
import type { SanityImageSource } from "@sanity/image-url";

import type { ImageProps } from "@/components/Image/Image";
import { Image } from "@/components/Image/Image";
import { cn } from "@/lib/cn";
import { urlFor } from "@/sanity/image-url";

type AvatarSize = "sm" | "md" | "lg";

function avatarImageSizesForVariant(size: AvatarSize): string {
  switch (size) {
    case "sm":
      return "24px";
    case "md":
      return "40px";
    case "lg":
      return "48px";
  }
}

const avatarVariants = cva("relative shrink-0 overflow-hidden rounded-full", {
  variants: {
    size: {
      sm: "size-6",
      md: "size-10",
      lg: "size-12",
    },
  },
  defaultVariants: { size: "md" },
});

const fallbackVariants = cva(
  "flex size-full items-center justify-center rounded-full border border-border-base-_tertiary bg-bg-base-primary",
  {
    variants: {
      size: {
        sm: "label-sm-medium",
        md: "label-lg-medium",
        lg: "label-lg-medium",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export type AvatarProps = Readonly<{
  size?: AvatarSize;
  className?: string;
  alt?: string;
  image?: SanityImageSource;
  src?: ImageProps["src"];
  firstName?: string;
  lastName?: string;
  initials?: string;
  sizes?: string;
  /** Hides the whole avatar (image or fallback initials) from assistive
   * technology — for contexts where adjacent text already names the person. */
  decorative?: boolean;
}>;

function resolveAvatarInitials(
  firstName: string | undefined,
  lastName: string | undefined,
  initials: string | undefined,
): string {
  if (initials != null && initials.length > 0) {
    return initials;
  }

  const firstInitial = firstName?.trim().charAt(0) ?? "";
  const lastInitial = lastName?.trim().charAt(0) ?? "";

  if (firstInitial.length === 0 && lastInitial.length === 0) {
    return "NR";
  }

  return `${firstInitial}${lastInitial}`.toUpperCase();
}

function resolveAvatarAlt(
  alt: string | undefined,
  firstName: string | undefined,
  lastName: string | undefined,
): string {
  // An explicit alt is kept verbatim — alt="" marks a decorative avatar that
  // screen readers must skip, not a missing description to backfill.
  if (alt != null) {
    return alt.trim();
  }

  const name = `${firstName ?? ""} ${lastName ?? ""}`.trim();

  return name.length > 0 ? name : "Avatar";
}

export const Avatar = ({
  size = "sm",
  className,
  alt,
  image,
  src,
  firstName,
  lastName,
  initials,
  sizes,
  decorative = false,
}: AvatarProps) => {
  const resolvedSrc = image == null ? src : urlFor(image).url();
  const hidden = decorative ? true : undefined;

  if (resolvedSrc != null) {
    return (
      <div
        aria-hidden={hidden}
        className={cn(avatarVariants({ size }), className)}
      >
        <Image
          alt={decorative ? "" : resolveAvatarAlt(alt, firstName, lastName)}
          className="object-cover"
          fill
          sizes={sizes ?? avatarImageSizesForVariant(size)}
          src={resolvedSrc}
        />
      </div>
    );
  }

  const resolvedInitials = resolveAvatarInitials(firstName, lastName, initials);

  return (
    <div
      aria-hidden={hidden}
      className={cn(avatarVariants({ size }), className)}
    >
      <span className={fallbackVariants({ size })}>{resolvedInitials}</span>
    </div>
  );
};

Avatar.displayName = "Avatar";
