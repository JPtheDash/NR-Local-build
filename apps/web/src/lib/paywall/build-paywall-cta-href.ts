const PAYWALL_CTA_REF = "paywall";

/**
 * Appends `ref=paywall` (and `returnUrl` when an article path is given) to a
 * subscribe/sign-in href, preserving any existing query string, so analytics
 * can attribute the click back to the paywall.
 */
export function buildPaywallCtaHref(
  href: string,
  articlePath: string | null,
): string {
  const [path, existingQuery = ""] = href.split("?", 2);
  const params = new URLSearchParams(existingQuery);
  params.set("ref", PAYWALL_CTA_REF);
  if (articlePath != null) {
    params.set("returnUrl", articlePath);
  }
  return `${path}?${params.toString()}`;
}
