/**
 * GROQ projection for the zero-articles-left paywall banner variant.
 * CTAs are fixed in code, not authored — see PaywallBanner / map-paywall-banner.
 */
export const paywallBannerVariantProjection = /* groq */ `
  overline,
  title,
  description,
  visualAssets[]{
    alt,
    asset,
    crop,
    hotspot
  }
`;

/**
 * GROQ projection for the create-account paywall banner variant. Only a
 * title is authored — it becomes the inline sign-in form's heading. No
 * overline, description, or visual assets, unlike zero-articles-left.
 */
export const paywallBannerCreateAccountProjection = /* groq */ `
  title
`;
