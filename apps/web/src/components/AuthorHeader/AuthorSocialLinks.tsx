"use client";

import type { ComponentType, SVGProps } from "react";
import { useT } from "next-i18next/client";

import { FacebookIcon } from "@/components/icons/facebook";
import { InstagramIcon } from "@/components/icons/instagram";
import { LinkIcon } from "@/components/icons/link";
import { LinkedinIcon } from "@/components/icons/linkedin";
import { MailIcon } from "@/components/icons/mail";
import { XIcon } from "@/components/icons/x";
import type { AuthorSocialLink } from "@/components/AuthorHeader/author-header-types";

type PlatformIcon = ComponentType<Readonly<SVGProps<SVGSVGElement>>>;

const platformIcons: Record<string, PlatformIcon> = {
  twitter: XIcon,
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  linkedin: LinkedinIcon,
  email: MailIcon,
};

const platformLabels: Record<string, string> = {
  twitter: "X",
  facebook: "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  email: "Email",
  website: "Website",
};

const linkHref = (link: AuthorSocialLink) =>
  link.platform === "email" ? `mailto:${link.url}` : link.url;

type AuthorSocialLinksProps = Readonly<{
  links: AuthorSocialLink[];
  name: string;
}>;

export const AuthorSocialLinks = ({ links, name }: AuthorSocialLinksProps) => {
  const { t } = useT("author-header");

  if (links.length === 0) {
    return null;
  }

  return (
    <ul className="m-0 flex list-none items-center gap-3 p-0" role="list">
      {links.map((link) => {
        const Icon = platformIcons[link.platform] ?? LinkIcon;
        return (
          <li key={link.platform}>
            <a
              aria-label={t("socialProfile", {
                name,
                platform: platformLabels[link.platform] ?? link.platform,
              })}
              className="flex size-7 items-center justify-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--colors-border-focus-outer)"
              href={linkHref(link)}
              rel="noopener noreferrer"
              target="_blank"
            >
              <Icon aria-hidden="true" className="size-5" />
            </a>
          </li>
        );
      })}
    </ul>
  );
};

AuthorSocialLinks.displayName = "AuthorSocialLinks";
