import { getFacebookEmbedSrc, resolveSocialEmbed } from "@nr/shared/embed";
import {
  resolveSupportedPlatform,
  SUPPORTED_SOCIAL_PLATFORMS,
} from "@nr/shared/supported-platforms";
import { getT } from "next-i18next/server";

import { SocialEmbedDisplay } from "./SocialEmbedDisplay";

type SocialEmbedProps = Readonly<{
  url?: string;
}>;

export const SocialEmbed = async ({ url }: SocialEmbedProps) => {
  if (!url) {
    return null;
  }

  const { t } = await getT("article-embeds", { lng: "en" });
  const resolved = resolveSocialEmbed(url);

  if (!resolved) {
    const platform = resolveSupportedPlatform(url, SUPPORTED_SOCIAL_PLATFORMS);
    return (
      <SocialEmbedDisplay
        variant="fallback"
        href={url}
        label={
          platform
            ? t("viewOnPlatform", { platform: platform.name })
            : t("openEmbed")
        }
      />
    );
  }

  if (resolved.platformId === "facebook") {
    return (
      <SocialEmbedDisplay
        variant="facebook"
        src={getFacebookEmbedSrc(url)}
        title={t("socialPostTitle", { platform: resolved.platformName })}
      />
    );
  }

  return (
    <SocialEmbedDisplay
      variant="post"
      platformId={resolved.platformId}
      url={url}
      postId={resolved.postId}
      fallbackLabel={t("viewOnPlatform", { platform: resolved.platformName })}
    />
  );
};
