import { draftMode } from "next/headers";
import { Suspense } from "react";

import { GlobalNavigationClient } from "@/components/GlobalNavigation/GlobalNavigationClient";
import type { GlobalNavigationVariant } from "@/components/GlobalNavigation/GlobalNavigation.types";
import { mapSanityGlobalNavigationToProps } from "@/components/GlobalNavigation/map-global-navigation";
import type { RequestFetchOptions } from "@/sanity/live";
import { getRequestFetchOptions } from "@/sanity/live";
import { getGlobalSettings } from "@/sanity/get-global-settings";

type GlobalNavigationProps = Readonly<{
  variant?: GlobalNavigationVariant;
}>;

async function CachedGlobalNavigation({
  perspective,
  stega,
  variant,
}: RequestFetchOptions & GlobalNavigationProps) {
  const data = await getGlobalSettings({ perspective, stega });
  const navigationProps = mapSanityGlobalNavigationToProps(data);

  return <GlobalNavigationClient {...navigationProps} variant={variant} />;
}

async function DynamicGlobalNavigation({ variant }: GlobalNavigationProps) {
  const { perspective, stega } = await getRequestFetchOptions();

  return (
    <CachedGlobalNavigation
      perspective={perspective}
      stega={stega}
      variant={variant}
    />
  );
}

export async function GlobalNavigation({ variant }: GlobalNavigationProps) {
  const { isEnabled: isDraftMode } = await draftMode();

  if (isDraftMode) {
    return (
      <Suspense fallback={null}>
        <DynamicGlobalNavigation variant={variant} />
      </Suspense>
    );
  }

  return (
    <CachedGlobalNavigation
      perspective="published"
      stega={false}
      variant={variant}
    />
  );
}
