import { fetchOembed } from "@/lib/oembed/fetch-oembed";

import { OembedEmbedDisplay } from "./OembedEmbedDisplay";

type OembedEmbedProps = Readonly<{
  url: string;
  title: string;
  fallbackLabel: string;
  className?: string;
  figureClassName?: string;
  caption?: string;
  allowFullScreen?: boolean;
  heightPx?: number;
  preserveAspectRatio?: boolean;
}>;

export const OembedEmbed = async ({
  url,
  title,
  fallbackLabel,
  className,
  figureClassName,
  caption,
  allowFullScreen,
  heightPx,
  preserveAspectRatio,
}: OembedEmbedProps) => {
  const result = await fetchOembed(url);

  return (
    <OembedEmbedDisplay
      result={result}
      href={url}
      title={title}
      fallbackLabel={fallbackLabel}
      className={className}
      figureClassName={figureClassName}
      caption={caption}
      allowFullScreen={allowFullScreen}
      heightPx={heightPx}
      preserveAspectRatio={preserveAspectRatio}
    />
  );
};
