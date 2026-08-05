import type { OembedResult } from "@/lib/oembed/fetch-oembed";

import { EmbedFallbackLink } from "./EmbedFallbackLink";
import { EmbedFrame } from "./EmbedFrame";

const DEFAULT_EMBED_HEIGHT = 480;

type OembedEmbedDisplayProps = Readonly<{
  result: OembedResult | null;
  href: string;
  title: string;
  fallbackLabel: string;
  className?: string;
  figureClassName?: string;
  caption?: string;
  allowFullScreen?: boolean;
  heightPx?: number;
  preserveAspectRatio?: boolean;
}>;

export const OembedEmbedDisplay = ({
  result,
  href,
  title,
  fallbackLabel,
  className,
  caption,
  figureClassName,
  allowFullScreen,
  heightPx,
  preserveAspectRatio,
}: OembedEmbedDisplayProps) => {
  if (!result) {
    return <EmbedFallbackLink href={href} label={fallbackLabel} />;
  }

  // Explicit height and an aspect-ratio className both set on the same
  // element causes the aspect-ratio to be ignored, so callers that want the
  // ratio preserved must opt out of the height fallback explicitly.
  const resolvedHeight = preserveAspectRatio
    ? undefined
    : (heightPx ?? result.height ?? DEFAULT_EMBED_HEIGHT);

  return (
    <EmbedFrame
      src={result.iframeSrc}
      title={title}
      className={className}
      figureClassName={figureClassName}
      caption={caption}
      heightPx={resolvedHeight}
      allowFullScreen={allowFullScreen}
    />
  );
};
