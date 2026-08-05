import { Image } from "@/components/Image/Image";
import type { ImageProps } from "@/components/Image/Image";

import {
  newsletterCardMediaDimensions,
  newsletterCardMediaFrameVariants,
} from "@/components/NewsletterCard/newsletter-card-media-variants";
import type { NewsletterCardSize } from "@/components/NewsletterCard/newsletter-card-variants";
import { cn } from "@/lib/cn";

export type NewsletterCardImage = Readonly<{
  src: ImageProps["src"];
  blurDataURL?: NonNullable<ImageProps["blurDataURL"]>;
  placeholder?: NonNullable<ImageProps["placeholder"]>;
}>;

export type NewsletterCardMediaProps = Readonly<{
  image?: NewsletterCardImage;
  size: NewsletterCardSize;
  className?: string;
}>;

export const NewsletterCardMedia = ({
  image,
  size,
  className,
}: NewsletterCardMediaProps) => {
  if (image == null) {
    return null;
  }

  const { width, height } = newsletterCardMediaDimensions(size);
  const imageBlurProps =
    image.placeholder === "blur" && image.blurDataURL
      ? { blurDataURL: image.blurDataURL, placeholder: image.placeholder }
      : {};

  return (
    <div
      aria-hidden="true"
      className={cn(newsletterCardMediaFrameVariants({ size }), className)}
      data-testid="newsletter-card-media"
    >
      <Image
        alt=""
        className="size-full object-cover"
        height={height}
        sizes={`${width}px`}
        src={image.src}
        width={width}
        {...imageBlurProps}
      />
    </div>
  );
};

NewsletterCardMedia.displayName = "NewsletterCardMedia";
