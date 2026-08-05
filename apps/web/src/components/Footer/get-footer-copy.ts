import { getT } from "next-i18next/server";
import { cacheLife } from "next/cache";

export type FooterCopy = Readonly<{
  copyright: string;
  legalLinksLabel: string;
}>;

/** Cached so the copyright year can be read from the clock inside a cache scope. */
export async function getFooterCopy(): Promise<FooterCopy> {
  "use cache";
  cacheLife("hours");

  const { t } = await getT("footer", { lng: "en" });

  return {
    copyright: t("copyright", { year: new Date().getFullYear() }),
    legalLinksLabel: t("legalLinks"),
  };
}
