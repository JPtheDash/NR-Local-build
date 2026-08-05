import { withWorkflow } from "@sanity-labs/sanity-plugin-workflows/schema";
import type { SchemaTypeDefinition } from "sanity";

import { ArticleWorkflowDocumentInput } from "../components/article-workflow-document-input";

import { podcastSeries } from "./podcastSeries";
import { simplecastPodcast } from "./simplecastPodcast";
import { videoSeries } from "./videoSeries";
import { article } from "./article";
import { articleSocialMedia } from "./articleSocialMedia";
import { videoEmbed } from "./videoEmbed";
import { socialEmbed } from "./socialEmbed";
import { pdfEmbed } from "./pdfEmbed";
import { imageGallery, imageGalleryItem } from "./imageGallery";
import { pullQuote } from "./pullQuote";
import { embedBlock } from "./embedBlock";
import { person } from "./person";
import { authorReport } from "./authorReport";
import { contributorTerms } from "./contributorTerms";
import { sectionTarget } from "./sectionTarget";
import { topic } from "./topic";
import { magazineSection } from "./magazineSection";
import { magazineIssue } from "./magazineIssue";
import { section } from "./section";
import { heroImage } from "./heroImage";
import { inlineImage } from "./inlineImage";
import { seoMetadata } from "./seoMetadata";
import { relatedContent } from "./relatedContent";
import { accessLevel } from "./accessLevel";
import { paywallBanner } from "./paywallBanner";
import { bylineAuthors } from "./bylineAuthors";
import { rssFeed } from "./rssFeed";
import { socialMediaAccount } from "./socialMediaAccount";
import { personRole } from "./personRole";
import { globalSettings } from "./globalSettings";
import { slackSettings } from "./slackSettings";
import { appleNewsSettings } from "./appleNewsSettings";
import { appleNewsTheme } from "./appleNewsTheme";
import { globalNavigation } from "./globalNavigation";
import { footer } from "./footer";
import { footerColumn } from "./footerColumn";
import { footerSocialLink } from "./footerSocialLink";
import { legalLanguage } from "./legalLanguage";
import { featureFlags } from "./featureFlags";
import { checkoutCountrySettings } from "./checkoutCountrySettings";
import { navTextLink } from "./navTextLink";
import { navImageLink } from "./navImageLink";
import { navColumn } from "./navColumn";
import {
  navExpandedMenuSecondarySlot,
  navExpandedMenuSlot,
} from "./navExpandedMenuSlot";
import { navPromoLink } from "./navPromoLink";
import { expandedMenu } from "./expandedMenu";
import { events } from "./events";
import { eventRegistrationOption } from "./eventRegistrationOption";
import { eventRegistrationField } from "./eventRegistrationField";
import { eventLandingPageContent } from "./eventLandingPageContent";
import { eventConfirmationEmailAttachments } from "./eventConfirmationEmailAttachments";
import { immersiveFeaturedContentPackage } from "./immersiveFeaturedContentPackage";
import { homePage } from "./homePage";
import { feedPage } from "./feedPage";
import { featured1UpContentPackage } from "./featured1UpContentPackage";
import { lowDensityContentPackage } from "./lowDensityContentPackage";
import { lowDensityImageTextItem } from "./lowDensityImageTextItem";
import { authorContentPackage } from "./authorContentPackage";
import { authorAdvertisementContentPackage } from "./authorAdvertisementContentPackage";
import { authorFeaturedContentPackage } from "./authorFeaturedContentPackage";
import { authorMediaContentPackage } from "./authorMediaContentPackage";
import {
  authorSocialQuote,
  authorSocialQuotesContentPackage,
} from "./authorSocialQuotesContentPackage";
import { authorSocialFeedContentPackage } from "./authorSocialFeedContentPackage";
import { authorStoriesContentPackage } from "./authorStoriesContentPackage";
import { contentPackageFilters } from "./contentPackageFilters";
import { fastSlowContentPackage } from "./fastSlowContentPackage";
import { fastSlowContentPackageColumn } from "./fastSlowContentPackageColumn";
import { featuredHeroContentPackage } from "./featuredHeroContentPackage";
import { standardCardPackage } from "./standardCardPackage";
import { topicListContentPackage } from "./topicListContentPackage";
import { stickyAdContentPackage } from "./stickyAdContentPackage";
import { adContentPackage } from "./adContentPackage";
import { highDensityContentPackageSlot } from "./highDensityContentPackageSlot";
import { highDensityContentPackage } from "./highDensityContentPackage";
import { highDensityTrendingContentPackage } from "./highDensityTrendingContentPackage";
import { mostPopularContentPackage } from "./mostPopularContentPackage";
import { topicPackage } from "./topicPackage";
import { mainContent } from "./mainContent";
import { additionalContent } from "./additionalContent";
import { quoteCard } from "./quoteCard";
import { newsletter } from "./newsletter";
import { newsletterContentPackage } from "./newsletterContentPackage";
import { videoFirstContentPackage } from "./videoFirstContentPackage";
import { subscriptionCtaBlock } from "./subscriptionCtaBlock";
import { recombeeHighDensityRecommendation } from "./recombeeHighDensityRecommendation";
import { recombeeRecommendation } from "./recombeeRecommendation";
import {
  faqContactCard,
  faqContentPackage,
  faqItem,
} from "./faqContentPackage";
import { faqPage } from "./faqPage";
import { subscriptionPlan } from "./subscriptionPlan";
import { subscriptionLandingPage } from "./subscriptionLandingPage";
import {
  valuePropThreeUpContentPackage,
  valuePropThreeUpItem,
} from "./valuePropThreeUpContentPackage";
import { checkoutDaisyChain, checkoutUpsellPlan } from "./checkoutDaisyChain";
import { donationConfiguration } from "./donationConfiguration";
import { promoBanner } from "./promoBanner";
import { accountDashboard } from "./accountDashboard";

const baseSchemaTypes: SchemaTypeDefinition[] = [
  article,
  podcastSeries,
  simplecastPodcast,
  videoSeries,
  articleSocialMedia,
  videoEmbed,
  socialEmbed,
  pdfEmbed,
  imageGallery,
  imageGalleryItem,
  pullQuote,
  embedBlock,
  person,
  authorReport,
  contributorTerms,
  sectionTarget,
  personRole,
  topic,
  magazineSection,
  magazineIssue,
  section,
  heroImage,
  inlineImage,
  seoMetadata,
  relatedContent,
  accessLevel,
  paywallBanner,
  bylineAuthors,
  rssFeed,
  socialMediaAccount,
  globalSettings,
  slackSettings,
  appleNewsSettings,
  appleNewsTheme,
  globalNavigation,
  footer,
  footerColumn,
  footerSocialLink,
  legalLanguage,
  featureFlags,
  checkoutCountrySettings,
  navTextLink,
  navImageLink,
  navColumn,
  navExpandedMenuSlot,
  navExpandedMenuSecondarySlot,
  navPromoLink,
  expandedMenu,
  recombeeHighDensityRecommendation,
  recombeeRecommendation,
  events,
  eventRegistrationOption,
  eventRegistrationField,
  eventLandingPageContent,
  eventConfirmationEmailAttachments,
  homePage,
  feedPage,
  immersiveFeaturedContentPackage,
  featured1UpContentPackage,
  lowDensityContentPackage,
  lowDensityImageTextItem,
  authorContentPackage,
  authorAdvertisementContentPackage,
  authorFeaturedContentPackage,
  authorMediaContentPackage,
  authorSocialQuote,
  authorSocialQuotesContentPackage,
  authorSocialFeedContentPackage,
  authorStoriesContentPackage,
  contentPackageFilters,
  fastSlowContentPackageColumn,
  fastSlowContentPackage,
  featuredHeroContentPackage,
  standardCardPackage,
  topicListContentPackage,
  stickyAdContentPackage,
  adContentPackage,
  highDensityContentPackageSlot,
  highDensityContentPackage,
  highDensityTrendingContentPackage,
  mostPopularContentPackage,
  topicPackage,
  mainContent,
  additionalContent,
  quoteCard,
  newsletter,
  newsletterContentPackage,
  videoFirstContentPackage,
  subscriptionCtaBlock,
  faqContentPackage,
  faqPage,
  faqContactCard,
  faqItem,
  subscriptionPlan,
  subscriptionLandingPage,
  valuePropThreeUpItem,
  valuePropThreeUpContentPackage,
  checkoutUpsellPlan,
  checkoutDaisyChain,
  donationConfiguration,
  promoBanner,
  accountDashboard,
];

const workflowExcludedDocumentTypes = [
  "authorReport",
  "contributorTerms",
  "globalSettings",
  "slackSettings",
  "appleNewsSettings",
  "appleNewsTheme",
  "topic",
  "magazineSection",
  "magazineIssue",
  "person",
  "accessLevel",
  "paywallBanner",
  "donationConfiguration",
  "accountDashboard",
] as const;

const decoratedSchemaTypes = withWorkflow({
  exclude: [...workflowExcludedDocumentTypes],
  injectAssignments: false,
})(baseSchemaTypes);

// Replace the plugin's linear status-path document input on `article` with our
// branching one (path follows the document's content type + urgency). The
// plugin's publish-gating validation and audit trail are left untouched.
export const schemaTypes: SchemaTypeDefinition[] = decoratedSchemaTypes.map(
  (type) => {
    if (type.name !== "article") {
      return type;
    }
    const articleType = type as {
      components?: Record<string, unknown>;
      fields?: { name: string }[];
    };
    // Our document input renders the workflow UI, so hide the raw `status` field
    // (injected by the plugin) to avoid a second, linear status path below it.
    const fields = (articleType.fields ?? []).map((field) =>
      field.name === "status" ? { ...field, hidden: true } : field,
    );
    return {
      ...type,
      fields,
      components: {
        ...articleType.components,
        input: ArticleWorkflowDocumentInput,
      },
    } as SchemaTypeDefinition;
  },
);
