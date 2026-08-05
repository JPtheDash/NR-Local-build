import { Suspense } from "react";
import { getT, initServerI18next } from "next-i18next/server";
import { draftMode } from "next/headers";
import { VisualEditing } from "next-sanity/visual-editing";

import { BasicHeader } from "@/components/BasicHeader/BasicHeader";
import { DisableDraftMode } from "@/components/disable-draft-mode";
import i18nConfig from "@/lib/i18n/config";
import { SanityLive } from "@/sanity/live";

initServerI18next(i18nConfig);

// draftMode() is a dynamic per-request API. Keeping it in the layout body
// would block the entire route from being statically prerendered. Moving it
// into an inner async component behind a Suspense boundary lets Next.js
// prerender the static shell and stream the draft UI when needed.
async function DraftModeContent() {
  const { isEnabled } = await draftMode();
  if (!isEnabled) {
    return null;
  }
  return (
    <>
      <SanityLive includeDrafts />
      <VisualEditing />
      <DisableDraftMode />
    </>
  );
}

export default async function SubscribeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { t } = await getT("subscription", { lng: "en" });
  return (
    <>
      <BasicHeader color="blue" subheading={t("heading")} />
      {children}
      <Suspense>
        <DraftModeContent />
      </Suspense>
    </>
  );
}
