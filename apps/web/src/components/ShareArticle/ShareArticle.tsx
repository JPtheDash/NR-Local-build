"use client";

import { useRef, useState } from "react";
import { useT } from "next-i18next/client";
import { Share } from "@capacitor/share";

import { useIsNativePlatform } from "@/hooks/use-is-native-platform";

import { Button } from "@/components/Button/Button";
import { ThreeDotsIcon } from "@/components/icons/3-dots";
import { FacebookIcon } from "@/components/icons/facebook";
import { ForwardIcon } from "@/components/icons/forward";
import { InstagramIcon } from "@/components/icons/instagram";
import { LinkedinIcon } from "@/components/icons/linkedin";
import { LinkIcon } from "@/components/icons/link";
import { MailIcon } from "@/components/icons/mail";
import { PrintIcon } from "@/components/icons/print";
import { ShareIcon } from "@/components/icons/share";
import { WhatsappIcon } from "@/components/icons/whatsapp";
import { XIcon } from "@/components/icons/x";
import type { ShareArticleIconConfig } from "@/components/ShareArticle/ShareArticleIcon";
import { ShareArticleIcon } from "@/components/ShareArticle/ShareArticleIcon";
import { ShareArticlePanel } from "@/components/ShareArticle/ShareArticlePanel";
import {
  buildFacebookShareUrl,
  buildLinkedinShareUrl,
  buildMailShareUrl,
  buildWhatsappShareUrl,
  buildXShareUrl,
} from "@/components/ShareArticle/share-links";
import { cn } from "@/lib/cn";
import {
  Popover as PopoverPrimitive,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover/popover";

export type ShareArticleVariant = "label" | "tooltip" | "icon";

export type ShareArticleProps = Readonly<{
  url: string;
  title: string;
  variant?: ShareArticleVariant;
  expandedByDefault?: boolean;
  className?: string;
}>;

export const ShareArticle = ({
  url,
  title,
  variant = "label",
  expandedByDefault = false,
  className,
}: ShareArticleProps) => {
  const { t } = useT("share-article");
  const [isExpanded, setIsExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isNative = useIsNativePlatform();

  const handleCopyLink = () => {
    void navigator.clipboard.writeText(url);
  };

  // The native app shell renders this site in a bare WKWebView with no browser
  // chrome, so for the compact trigger variants (icon/tooltip) the OS's own
  // share sheet (Messages, Mail, AirDrop, installed apps) is strictly better
  // than the custom popover of platform links — hand off to it directly. The
  // `label` variant renders its icons inline on the page (no trigger), so it's
  // left as-is on native to preserve its visible "Share this article" label
  // and layout; only the popover-triggering variants collapse to one button.
  if (isNative && (variant === "icon" || variant === "tooltip")) {
    const handleNativeShare = () => {
      void Share.share({ title, url, dialogTitle: t("label") });
    };

    if (variant === "icon") {
      return (
        <Button
          variant="icon-tertiary"
          size="sm"
          icon={<ShareIcon />}
          srText={t("label")}
          onClick={handleNativeShare}
        />
      );
    }

    return (
      // `className` isn't applied here deliberately — on the web path it
      // targets ShareArticlePanel (the popover content), not this trigger
      // button, and there's no equivalent panel on native. Applying it to
      // the trigger instead would make the prop target a different element
      // depending on platform.
      <Button
        variant="secondary"
        size="lg"
        leftIcon={<ForwardIcon />}
        aria-label={t("label")}
        className="min-h-(--size-button-height-lg)"
        onClick={handleNativeShare}
      />
    );
  }

  const handleOpenChange = (open: boolean) => {
    if (open) {
      requestAnimationFrame(() => {
        // eslint-disable-next-line @typescript-eslint/consistent-type-assertions
        (containerRef.current?.children[0] as HTMLButtonElement)?.focus();
      });
    }
  };

  const socialIcons: ShareArticleIconConfig[] = [
    {
      id: "facebook",
      icon: <FacebookIcon />,
      label: t("facebook"),
      href: buildFacebookShareUrl(url),
    },
    {
      id: "x",
      icon: <XIcon />,
      label: t("x"),
      href: buildXShareUrl(url, title),
    },
    {
      id: "instagram",
      icon: <InstagramIcon />,
      label: t("instagram"),
      onClick: handleCopyLink,
    },
    {
      id: "linkedin",
      icon: <LinkedinIcon />,
      label: t("linkedin"),
      href: buildLinkedinShareUrl(url),
    },
  ];

  const moreIcons: ShareArticleIconConfig[] = [
    {
      id: "whatsapp",
      icon: <WhatsappIcon />,
      label: t("whatsapp"),
      href: buildWhatsappShareUrl(url, title),
    },
    {
      id: "link",
      icon: <LinkIcon />,
      label: t("copyLink"),
      onClick: handleCopyLink,
    },
    {
      id: "print",
      icon: <PrintIcon />,
      label: t("print"),
      onClick: () => window.print(),
    },
    {
      id: "mail",
      icon: <MailIcon />,
      label: t("email"),
      href: buildMailShareUrl(url, title),
    },
  ];

  const showMoreIcons = expandedByDefault || isExpanded;

  const handleMoreOptionsClick = () => {
    setIsExpanded(true);
    requestAnimationFrame(() => {
      const firstMoreIcon = containerRef.current?.children[socialIcons.length];
      // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- containerRef holds ShareArticleIcon buttons/links, which are always focusable
      (firstMoreIcon as HTMLElement)?.focus();
    });
  };

  const iconRow = (
    <div ref={containerRef} className="flex items-center gap-3">
      {socialIcons.map(({ id, ...icon }) => (
        <ShareArticleIcon key={id} {...icon} />
      ))}
      {showMoreIcons ? (
        moreIcons.map(({ id, ...icon }) => (
          <ShareArticleIcon key={id} {...icon} />
        ))
      ) : (
        <Button
          variant="icon-tertiary"
          icon={<ThreeDotsIcon />}
          srText={t("moreOptions")}
          onClick={handleMoreOptionsClick}
        />
      )}
    </div>
  );

  if (variant === "tooltip" || variant === "icon") {
    return (
      <PopoverPrimitive onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          {variant === "icon" ? (
            <Button
              variant="icon-tertiary"
              size="sm"
              icon={<ShareIcon />}
              srText={t("label")}
            />
          ) : (
            <Button
              variant="secondary"
              size="lg"
              leftIcon={<ForwardIcon />}
              aria-label={t("label")}
              className={cn(
                "min-h-(--size-button-height-lg)",
                "data-[state=open]:border-border-button-secondary-hover data-[state=open]:bg-bg-button-secondary-hover data-[state=open]:text-text-button-secondary-icon-hover",
              )}
            />
          )}
        </PopoverTrigger>
        <PopoverContent onOpenAutoFocus={(e) => e.preventDefault()}>
          <ShareArticlePanel className={className}>{iconRow}</ShareArticlePanel>
        </PopoverContent>
      </PopoverPrimitive>
    );
  }

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <p className="body-sm-regular-italic">{t("label")}</p>
      {iconRow}
    </div>
  );
};

ShareArticle.displayName = "ShareArticle";
