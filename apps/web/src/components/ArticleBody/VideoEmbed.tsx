import { resolveVideoEmbedSource } from "@nr/shared/video-embed";
import { DEFAULT_VIDEO_ORIENTATION } from "@nr/shared/video-orientation";
import type { VideoOrientation } from "@nr/shared/video-orientation";
import { getT } from "next-i18next/server";

import { EmbedFrame } from "./EmbedFrame";
import { AniviewPlayer } from "@/components/AniviewPlayer/AniviewPlayer";
import { ConnatixPlayer } from "@/components/ConnatixPlayer/ConnatixPlayer";
import { VideoEmbedPlayer } from "@/components/VideoEmbedPlayer/VideoEmbedPlayer";
import { cn } from "@/lib/cn";

type VideoEmbedProps = Readonly<{
  url?: string;
  fileUrl?: string;
  orientation?: VideoOrientation;
  breakout?: boolean;
}>;

// Vertical videos render in a centred, width-capped 9:16 portrait frame;
// horizontal videos keep the full-width 16:9 frame. Shared by the Aniview and
// native player branches so both respect the videoEmbed orientation field.
const videoAspectClassName = (orientation: VideoOrientation) =>
  orientation === "vertical"
    ? "mx-auto aspect-9/16 w-full max-w-100"
    : "aspect-video";

export const VideoEmbed = async ({
  url,
  fileUrl,
  orientation = DEFAULT_VIDEO_ORIENTATION,
  breakout,
}: VideoEmbedProps) => {
  const resolved = resolveVideoEmbedSource({ url, fileUrl });
  if (!resolved) {
    return null;
  }

  const { t } = await getT("article-embeds", { lng: "en" });
  const figureClassName = cn({ "article-body-breakout": breakout });

  if (resolved.kind === "aniview") {
    return (
      <div className={cn("my-8", figureClassName)}>
        <div className={videoAspectClassName(orientation)}>
          <AniviewPlayer
            url={resolved.url}
            variant="inline"
            orientation={orientation}
            title={t("videoTitle")}
            className="size-full"
          />
        </div>
      </div>
    );
  }

  if (resolved.kind === "connatix") {
    return (
      <div className={cn("my-8", figureClassName)}>
        <div className={videoAspectClassName(orientation)}>
          <ConnatixPlayer
            mediaId={resolved.mediaId}
            orientation={orientation}
            title={t("videoTitle")}
            className="size-full"
          />
        </div>
      </div>
    );
  }

  if (resolved.kind === "jwplayer") {
    return (
      <EmbedFrame
        src={resolved.url}
        title={t("videoTitle")}
        className="aspect-video"
        figureClassName={figureClassName}
        allowFullScreen
      />
    );
  }

  return (
    <VideoEmbedPlayer
      src={resolved.src}
      title={t("videoTitle")}
      aspectClassName={videoAspectClassName(orientation)}
      figureClassName={figureClassName}
    />
  );
};
