import { EarthGlobeIcon } from "@sanity/icons/EarthGlobe";
import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { ImageIcon } from "@sanity/icons/Image";
import { LinkedinIcon } from "@sanity/icons/Linkedin";
import { PlayIcon } from "@sanity/icons/Play";
import { TwitterIcon } from "@sanity/icons/Twitter";
import { UsersIcon } from "@sanity/icons/Users";
import type { ComponentType, SVGProps } from "react";

export const SOCIAL_MEDIA_PLATFORMS = [
  { title: "Twitter", value: "twitter", icon: TwitterIcon },
  { title: "Facebook", value: "facebook", icon: UsersIcon },
  { title: "Instagram", value: "instagram", icon: ImageIcon },
  { title: "LinkedIn", value: "linkedin", icon: LinkedinIcon },
  { title: "YouTube", value: "youtube", icon: PlayIcon },
  { title: "Website", value: "website", icon: EarthGlobeIcon },
  { title: "Email", value: "email", icon: EnvelopeIcon },
] as const;

export type SocialMediaPlatform =
  (typeof SOCIAL_MEDIA_PLATFORMS)[number]["value"];

export type SocialMediaPlatformIcon = ComponentType<SVGProps<SVGSVGElement>>;

type SocialMediaPlatformDefinition = {
  readonly title: string;
  readonly value: SocialMediaPlatform;
  readonly icon: SocialMediaPlatformIcon;
};

const indexPlatformsByValue = <
  const T extends readonly SocialMediaPlatformDefinition[],
>(
  platforms: T,
): Record<SocialMediaPlatform, T[number]> =>
  Object.fromEntries(
    platforms.map((platform) => [platform.value, platform]),
  ) as Record<SocialMediaPlatform, T[number]>;

export const socialMediaPlatformByValue = indexPlatformsByValue(
  SOCIAL_MEDIA_PLATFORMS,
);

export const isSocialMediaPlatform = (
  value: unknown,
): value is SocialMediaPlatform =>
  SOCIAL_MEDIA_PLATFORMS.some((platform) => platform.value === value);
