"use client";

import Link from "next/link";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";

type MediaRowViewAllLinkProps = Readonly<{
  href: string;
}>;

export const MediaRowViewAllLink = ({ href }: MediaRowViewAllLinkProps) => {
  const { t } = useT("media-row-package");

  return (
    <Button asChild className="shrink-0" size="md" variant="tertiary">
      <Link href={href}>{t("viewAll")}</Link>
    </Button>
  );
};

MediaRowViewAllLink.displayName = "MediaRowViewAllLink";
