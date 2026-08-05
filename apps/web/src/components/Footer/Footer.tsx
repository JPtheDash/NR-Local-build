import { draftMode } from "next/headers";
import { initServerI18next } from "next-i18next/server";
import { Suspense } from "react";

import { FooterDisplay } from "@/components/Footer/FooterDisplay";
import { getFooterCopy } from "@/components/Footer/get-footer-copy";
import { mapSanityFooterToProps } from "@/components/Footer/map-footer";
import i18nConfig from "@/lib/i18n/config";
import { getGlobalSettings } from "@/sanity/get-global-settings";
import type { RequestFetchOptions } from "@/sanity/live";
import { getRequestFetchOptions } from "@/sanity/live";

initServerI18next(i18nConfig);

async function CachedFooter({ perspective, stega }: RequestFetchOptions) {
  const data = await getGlobalSettings({ perspective, stega });
  const content = mapSanityFooterToProps(data);

  if (content == null) {
    return null;
  }

  const { copyright, legalLinksLabel } = await getFooterCopy();

  return (
    <FooterDisplay
      content={content}
      copyright={copyright}
      legalLinksLabel={legalLinksLabel}
    />
  );
}

async function DynamicFooter() {
  const { perspective, stega } = await getRequestFetchOptions();

  return <CachedFooter perspective={perspective} stega={stega} />;
}

export async function Footer() {
  const { isEnabled: isDraftMode } = await draftMode();

  if (isDraftMode) {
    return (
      <Suspense fallback={null}>
        <DynamicFooter />
      </Suspense>
    );
  }

  return <CachedFooter perspective="published" stega={false} />;
}
