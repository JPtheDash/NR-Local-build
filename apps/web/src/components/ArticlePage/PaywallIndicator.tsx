import { getT } from "next-i18next/server";
import Link from "next/link";

import { Button } from "@/components/Button/Button";
import { Separator } from "@/components/ui/separator/separator";
import { buildPaywallCtaHref } from "@/lib/paywall/build-paywall-cta-href";

const FALLBACK_SUBSCRIBE_URL = "/subscribe";

type PaywallIndicatorProps = Readonly<{
  accessLevel:
    | { title?: string | null; subscriptionLandingPageUrl?: string | null }
    | null
    | undefined;
  articlePath: string | null;
}>;

export async function PaywallIndicator({
  accessLevel,
  articlePath,
}: PaywallIndicatorProps) {
  const { t } = await getT("paywall", { lng: "en" });
  const heading =
    accessLevel?.title == null
      ? t("indicatorHeadingFallback")
      : t("indicatorHeading", { accessLevel: accessLevel.title });
  const ctaHref = buildPaywallCtaHref(
    accessLevel?.subscriptionLandingPageUrl || FALLBACK_SUBSCRIBE_URL,
    articlePath,
  );

  return (
    <div
      className="flex w-full flex-col items-start gap-4 lg:mx-auto lg:w-159"
      data-testid="paywall-indicator"
    >
      <Separator orientation="horizontal" className="w-full" />
      <p className="heading-md-regular">{heading}</p>
      <Button asChild variant="primary">
        <Link href={ctaHref}>{t("indicatorCtaLabel")}</Link>
      </Button>
    </div>
  );
}
