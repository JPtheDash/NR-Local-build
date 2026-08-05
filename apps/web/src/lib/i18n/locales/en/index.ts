import type { Namespace } from "../../namespaces";
import accountMenu from "./account-menu.json";
import accountSummary from "./account-summary.json";
import adPlaceholder from "./ad-placeholder.json";
import article from "./article.json";
import articleAuthor from "./article-author.json";
import articleEmbeds from "./article-embeds.json";
import articleListCard from "./article-list-card.json";
import articleTags from "./article-tags.json";
import articleToolbar from "./article-toolbar.json";
import authorBioPage from "./author-bio-page.json";
import authorContentPackage from "./author-content-package.json";
import authorHeader from "./author-header.json";
import authorHub from "./author-hub.json";
import authorListCard from "./author-list-card.json";
import byline from "./byline.json";
import cancelSubscription from "./cancel-subscription.json";
import carousel from "./carousel.json";
import checkout from "./checkout.json";
import comments from "./comments.json";
import common from "./common.json";
import contentListing from "./content-listing.json";
import deviceTokens from "./device-tokens.json";
import expandableHub from "./expandable-hub.json";
import faqContentPackage from "./faq-content-package.json";
import fastAndSlow from "./fast-and-slow.json";
import follows from "./follows.json";
import footer from "./footer.json";
import giftUpsell from "./gift-upsell.json";
import imageGallery from "./image-gallery.json";
import logout from "./logout.json";
import lowDensityContentPackage from "./low-density-content-package.json";
import featuredHeroCard from "./featured-hero-card.json";
import makeADonation from "./make-a-donation.json";
import manageFollowing from "./manage-following.json";
import manageProfile from "./manage-profile.json";
import manageSubscription from "./manage-subscription.json";
import inviteFriends from "./invite-friends.json";
import listingHeader from "./listing-header.json";
import me from "./me.json";
import mediaCard from "./media-card.json";
import mediaDuration from "./media-duration.json";
import mediaRowPackage from "./media-row-package.json";
import navigation from "./navigation.json";
import newsletter from "./newsletter.json";
import newsletterCard from "./newsletter-card.json";
import notFound from "./not-found.json";
import offline from "./offline.json";
import orderConfirmation from "./order-confirmation.json";
import pauseSubscriptionModal from "./pause-subscription-modal.json";
import payment from "./payment.json";
import paywall from "./paywall.json";
import pdfBundle from "./pdf-bundle.json";
import radioGroup from "./radio-group.json";
import recommendedNewsletter from "./recommended-newsletter.json";
import sectionHub from "./section-hub.json";
import shareArticle from "./share-article.json";
import shipping from "./shipping.json";
import signIn from "./sign-in.json";
import signUp from "./sign-up.json";
import subscription from "./subscription.json";
import subscriptionCancelledConfirmation from "./subscription-cancelled-confirmation.json";
import tag from "./tag.json";
import topicHub from "./topic-hub.json";
import welcome from "./welcome.json";
import upsell from "./upsell.json";
import videoFirstContentPackage from "./video-first-content-package.json";

const locales = {
  "account-menu": accountMenu,
  "account-summary": accountSummary,
  "ad-placeholder": adPlaceholder,
  article,
  "article-author": articleAuthor,
  "article-embeds": articleEmbeds,
  "article-list-card": articleListCard,
  "article-tags": articleTags,
  "article-toolbar": articleToolbar,
  "author-bio-page": authorBioPage,
  "author-content-package": authorContentPackage,
  "author-header": authorHeader,
  "author-hub": authorHub,
  "author-list-card": authorListCard,
  byline,
  "cancel-subscription": cancelSubscription,
  carousel,
  checkout,
  comments,
  common,
  "content-listing": contentListing,
  "device-tokens": deviceTokens,
  "expandable-hub": expandableHub,
  "faq-content-package": faqContentPackage,
  "fast-and-slow": fastAndSlow,
  "featured-hero-card": featuredHeroCard,
  follows,
  footer,
  "gift-upsell": giftUpsell,
  "image-gallery": imageGallery,
  "invite-friends": inviteFriends,
  "listing-header": listingHeader,
  logout,
  "low-density-content-package": lowDensityContentPackage,
  "make-a-donation": makeADonation,
  "manage-following": manageFollowing,
  "manage-profile": manageProfile,
  "manage-subscription": manageSubscription,
  me,
  "media-card": mediaCard,
  "media-duration": mediaDuration,
  "media-row-package": mediaRowPackage,
  navigation,
  newsletter,
  "newsletter-card": newsletterCard,
  "not-found": notFound,
  offline,
  "order-confirmation": orderConfirmation,
  "pause-subscription-modal": pauseSubscriptionModal,
  payment,
  paywall,
  "pdf-bundle": pdfBundle,
  "radio-group": radioGroup,
  "recommended-newsletter": recommendedNewsletter,
  "section-hub": sectionHub,
  "share-article": shareArticle,
  shipping,
  "sign-in": signIn,
  "sign-up": signUp,
  subscription,
  "subscription-cancelled-confirmation": subscriptionCancelledConfirmation,
  tag,
  "topic-hub": topicHub,
  welcome,
  upsell,
  "video-first-content-package": videoFirstContentPackage,
} satisfies Record<Namespace, unknown>;

export default locales;
