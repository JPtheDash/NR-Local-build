import type { SupportedSocialPlatformId } from "@nr/shared/supported-platforms";

import { EmbedFallbackLink } from "./EmbedFallbackLink";
import { EmbedFrame } from "./EmbedFrame";
import { SocialPostEmbed } from "./SocialPostEmbed";

export type SocialEmbedDisplayProps =
  | Readonly<{ variant: "fallback"; href: string; label: string }>
  | Readonly<{ variant: "facebook"; src: string; title: string }>
  | Readonly<{
      variant: "post";
      platformId: Exclude<SupportedSocialPlatformId, "facebook">;
      url: string;
      postId: string;
      fallbackLabel: string;
    }>;

export const SocialEmbedDisplay = (props: SocialEmbedDisplayProps) => {
  if (props.variant === "fallback") {
    return <EmbedFallbackLink href={props.href} label={props.label} />;
  }

  if (props.variant === "facebook") {
    return (
      <EmbedFrame
        src={props.src}
        title={props.title}
        className="mx-auto max-w-lg"
        heightPx={640}
      />
    );
  }

  return (
    <SocialPostEmbed
      platformId={props.platformId}
      url={props.url}
      postId={props.postId}
      fallbackLabel={props.fallbackLabel}
    />
  );
};
