import type { ImageProps } from "@/components/Image/Image";
import { Image } from "@/components/Image/Image";
import { cn } from "@/lib/cn";

type InlineImageBlockProps = Readonly<{
  image: ImageProps;
  caption?: string;
  breakout?: boolean;
}>;

export const InlineImageBlock = ({
  image,
  caption,
  breakout,
}: InlineImageBlockProps) => (
  <figure
    data-testid="inline-image-block"
    className={cn(
      "flex flex-col items-start gap-3",
      breakout && "lg:article-body-breakout",
    )}
  >
    <Image {...image} className="h-auto w-full" />
    {caption && (
      <figcaption className="body-xs-regular-italic text-text-base-secondary">
        {caption}
      </figcaption>
    )}
  </figure>
);

InlineImageBlock.displayName = "InlineImageBlock";
