import { Suspense } from "react";
import { draftMode } from "next/headers";

import { FeaturedHeroContentPackage } from "@/components/FeaturedHeroContentPackage/FeaturedHeroContentPackage";
import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import { HomePageContentPackages } from "@/components/HomePage/HomePageContentPackages";
import { mapFeaturedHeroContentPackageToProps } from "@/components/FeaturedHeroContentPackage/map-featured-hero-content-package";
import { getGlobalSettings } from "@/sanity/get-global-settings";
import { getHomePage } from "@/sanity/get-home-page";
import type { RequestFetchOptions } from "@/sanity/live";
import { getRequestFetchOptions } from "@/sanity/live";

export default async function Home() {
  const { isEnabled: isDraftMode } = await draftMode();
  return (
    <>
      <GlobalNavigation />
      <main className="pt-global-nav">
        {isDraftMode ? (
          <Suspense fallback={null}>
            <DynamicHomePage />
          </Suspense>
        ) : (
          <CachedHomePage perspective="published" stega={false} />
        )}
      </main>
    </>
  );
}

async function DynamicHomePage() {
  const { perspective, stega } = await getRequestFetchOptions();
  return <CachedHomePage perspective={perspective} stega={stega} />;
}

async function CachedHomePage({ perspective, stega }: RequestFetchOptions) {
  const [homePage, globalSettings] = await Promise.all([
    getHomePage({ perspective, stega }),
    getGlobalSettings({ perspective, stega }),
  ]);

  if (!homePage) {
    return <p>No active homepage configured.</p>;
  }

  const heroProps = mapFeaturedHeroContentPackageToProps(homePage);

  return (
    <>
      {heroProps && <FeaturedHeroContentPackage {...heroProps} />}
      <HomePageContentPackages
        flag={globalSettings?.recommendationsFlag ?? null}
        homePage={homePage}
      />
    </>
  );
}
