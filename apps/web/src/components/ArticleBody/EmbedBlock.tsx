import { extractIframeSrc } from "@nr/shared/embed";
import { resolveOembedProvider } from "@nr/shared/oembed-providers";
import { getT } from "next-i18next/server";

import { EmbedBlockDisplay } from "./EmbedBlockDisplay";
import { OembedEmbed } from "./OembedEmbed";

const DEFAULT_EMBED_HEIGHT = 480;

type EmbedBlockProps = Readonly<{
  embed?: string;
  title?: string;
  height?: number;
}>;

export const EmbedBlock = async ({ embed, title, height }: EmbedBlockProps) => {
  if (!embed) {
    return null;
  }

  const trimmed = embed.trim();
  const { t } = await getT("article-embeds", { lng: "en" });

  if (resolveOembedProvider(trimmed)) {
    return (
      <OembedEmbed
        url={trimmed}
        title={title ?? t("embedTitle")}
        fallbackLabel={t("openEmbed")}
        caption={title}
        heightPx={height}
        allowFullScreen
      />
    );
  }

  const src = extractIframeSrc(trimmed);

  if (!src) {
    return null;
  }

  return (
    <EmbedBlockDisplay
      src={src}
      title={title ?? t("embedTitle")}
      caption={title}
      heightPx={height ?? DEFAULT_EMBED_HEIGHT}
    />
  );
};
