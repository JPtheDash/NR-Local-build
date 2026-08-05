"use client";

import { useT } from "next-i18next/client";
import type { ComponentType, SVGProps } from "react";

import type {
  FooterSocialLink,
  FooterSocialPlatform,
} from "@/components/Footer/Footer.types";
import { FacebookIcon } from "@/components/icons/facebook";
import { InstagramIcon } from "@/components/icons/instagram";
import { LinkedinIcon } from "@/components/icons/linkedin";
import { RedditIcon } from "@/components/icons/reddit";
import { RumbleIcon } from "@/components/icons/rumble";
import { ThreadsIcon } from "@/components/icons/threads";
import { TiktokIcon } from "@/components/icons/tiktok";
import { XIcon } from "@/components/icons/x";
import { YoutubeIcon } from "@/components/icons/youtube";
import { getExternalLinkProps } from "@/lib/link/external-link";

const platformIcons: Record<
  FooterSocialPlatform,
  ComponentType<Readonly<SVGProps<SVGSVGElement>>>
> = {
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  linkedin: LinkedinIcon,
  reddit: RedditIcon,
  rumble: RumbleIcon,
  threads: ThreadsIcon,
  tiktok: TiktokIcon,
  x: XIcon,
  youtube: YoutubeIcon,
};

const platformNames: Record<FooterSocialPlatform, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  reddit: "Reddit",
  rumble: "Rumble",
  threads: "Threads",
  tiktok: "TikTok",
  x: "X",
  youtube: "YouTube",
};

export type FooterSocialLinksProps = Readonly<{
  links: FooterSocialLink[];
}>;

export const FooterSocialLinks = ({ links }: FooterSocialLinksProps) => {
  const { t } = useT("footer");

  if (links.length === 0) {
    return null;
  }

  return (
    <ul className="flex list-none flex-wrap items-center gap-6" role="list">
      {links.map((link) => {
        const Icon = platformIcons[link.platform];

        if (Icon == null) {
          return null;
        }

        return (
          <li key={link.key}>
            <a
              aria-label={t("followOn", {
                platform: platformNames[link.platform],
              })}
              className="text-text-icon-primary focus-ring inline-flex size-6 items-center justify-center hover:opacity-80"
              href={link.href}
              {...getExternalLinkProps(link.href)}
            >
              <Icon className="size-6" />
            </a>
          </li>
        );
      })}
    </ul>
  );
};
