import { contextDocumentTypeName } from "@sanity/assist";
import { BarChartIcon } from "@sanity/icons/BarChart";
import { BookIcon } from "@sanity/icons/Book";
import { CalendarIcon } from "@sanity/icons/Calendar";
import { CogIcon } from "@sanity/icons/Cog";
import { ColorWheelIcon } from "@sanity/icons/ColorWheel";
import { CommentIcon } from "@sanity/icons/Comment";
import { ComposeIcon } from "@sanity/icons/Compose";
import { DocumentIcon } from "@sanity/icons/Document";
import { DocumentsIcon } from "@sanity/icons/Documents";
import { MobileDeviceIcon } from "@sanity/icons/MobileDevice";
import { SparklesIcon } from "@sanity/icons/Sparkles";
import { SplitVerticalIcon } from "@sanity/icons/SplitVertical";
import { StackCompactIcon } from "@sanity/icons/StackCompact";
import { TagIcon } from "@sanity/icons/Tag";
import { UserIcon } from "@sanity/icons/User";
import { UsersIcon } from "@sanity/icons/Users";
import type {
  DefaultDocumentNodeResolver,
  StructureResolver,
} from "sanity/structure";

import { AppleNewsArticleView } from "./components/apple-news/apple-news-article-view";
import { AppleNewsThemePreview } from "./components/apple-news/apple-news-theme-preview";
import { AppleNewsThemeTools } from "./components/apple-news/apple-news-theme-tools";
import { AuthorReportView } from "./components/author-report-view";
import { WorkflowKanbanBoard } from "./components/workflow-kanban-board";
import { topicStructureListItem } from "./lib/topic/topic-structure";
import { STUDIO_ROLES, userHasStudioRole } from "./lib/studio-roles";

const singletonDocumentTypes = [
  "globalSettings",
  "slackSettings",
  "appleNewsSettings",
  "accountDashboard",
] as const;
const seriesDocumentTypes = ["podcastSeries", "videoSeries"] as const;
const pagesDocumentTypes = [
  "homePage",
  "feedPage",
  "faqPage",
  "subscriptionLandingPage",
] as const;
const magazineDocumentTypes = ["magazineIssue", "magazineSection"] as const;
const taxonomyDocumentTypes = ["topic", "section"] as const;
const settingsDocumentTypes = [
  ...singletonDocumentTypes,
  "newsletter",
  "checkoutDaisyChain",
  "donationConfiguration",
  "appleNewsTheme",
  "workflow.definition",
  "accessLevel",
  "paywallBanner",
  "legalLanguage",
] as const;

const structureExcludedDocumentTypes = [
  ...settingsDocumentTypes,
  ...seriesDocumentTypes,
  ...pagesDocumentTypes,
  ...magazineDocumentTypes,
  ...taxonomyDocumentTypes,
  "authorReport",
  "contributorTerms",
  "article",
  "person",
  "events",
  contextDocumentTypeName,
] as const;

type StructureExcludedDocumentType =
  (typeof structureExcludedDocumentTypes)[number];

export const structure: StructureResolver = (S, context) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .title("Workflow Board")
        .icon(SplitVerticalIcon)
        .id("workflowBoard")
        .child(
          S.component(WorkflowKanbanBoard)
            .title("Workflow Board")
            .id("workflowBoard"),
        ),
      ...(userHasStudioRole(context.currentUser, STUDIO_ROLES.businessLeader)
        ? [
            S.listItem()
              .title("Business Operations")
              .icon(UsersIcon)
              .id("businessOperations")
              .child(
                S.list()
                  .title("Business Operations")
                  .items([
                    S.listItem()
                      .title("Author Reports")
                      .icon(BarChartIcon)
                      .id("authorReports")
                      .child(
                        S.documentTypeList("authorReport").title(
                          "Author Reports",
                        ),
                      ),
                    S.listItem()
                      .title("Contributor Terms")
                      .icon(UsersIcon)
                      .id("contributorTerms")
                      .child(
                        S.documentTypeList("contributorTerms").title(
                          "Contributor Terms",
                        ),
                      ),
                  ]),
              ),
          ]
        : []),
      S.divider(),
      S.documentTypeListItem("article").title("Articles").icon(DocumentIcon),
      S.documentTypeListItem("person").title("People").icon(UserIcon),
      S.documentTypeListItem("events").title("Events").icon(CalendarIcon),
      S.listItem()
        .title("Pages")
        .icon(DocumentsIcon)
        .id("pages")
        .child(
          S.list()
            .title("Pages")
            .items([
              S.documentTypeListItem("homePage").title("Home Page"),
              S.documentTypeListItem("feedPage").title("My Feed Page"),
              S.documentTypeListItem("faqPage").title("FAQ Page"),
              S.documentTypeListItem("subscriptionLandingPage").title(
                "Subscription Landing Page",
              ),
            ]),
        ),
      S.listItem()
        .title("Magazine")
        .icon(BookIcon)
        .id("magazine")
        .child(
          S.list()
            .title("Magazine")
            .items([
              S.documentTypeListItem("magazineIssue").title("Magazine Issue"),
              S.documentTypeListItem("magazineSection").title(
                "Magazine Section",
              ),
            ]),
        ),
      S.listItem()
        .title("Series")
        .icon(StackCompactIcon)
        .id("series")
        .child(
          S.list()
            .title("Series")
            .items([
              S.documentTypeListItem("podcastSeries").title("Podcast Series"),
              S.documentTypeListItem("videoSeries").title("Video Series"),
            ]),
        ),
      S.divider(),
      S.listItem()
        .title("Taxonomy")
        .icon(TagIcon)
        .id("taxonomy")
        .child(
          S.list()
            .title("Taxonomy")
            .items([
              topicStructureListItem(S),
              S.documentTypeListItem("section").title("Section"),
            ]),
        ),
      S.listItem()
        .title("Settings")
        .icon(CogIcon)
        .id("settings")
        .child(
          S.list()
            .title("Settings")
            .items([
              S.listItem()
                .title("Global Settings")
                .icon(CogIcon)
                .id("globalSettings")
                .child(
                  S.document()
                    .schemaType("globalSettings")
                    .documentId("globalSettings"),
                ),
              S.listItem()
                .title("Slack Notifications")
                .icon(CommentIcon)
                .id("slackSettings")
                .child(
                  S.document()
                    .schemaType("slackSettings")
                    .documentId("slackSettings"),
                ),
              S.listItem()
                .title("Account Dashboard")
                .icon(UserIcon)
                .id("accountDashboard")
                .child(
                  S.document()
                    .schemaType("accountDashboard")
                    .documentId("accountDashboard"),
                ),
              S.documentTypeListItem("workflow.definition").title(
                "Workflow Definition",
              ),
              S.documentTypeListItem("newsletter").title("Newsletter"),
              S.documentTypeListItem("donationConfiguration").title(
                "Donation Configuration",
              ),
              S.documentTypeListItem("checkoutDaisyChain").title(
                "Checkout Daisy Chain",
              ),
              S.documentTypeListItem("accessLevel").title("Access Level"),
              S.documentTypeListItem("paywallBanner").title("Paywall Banner"),
              S.documentTypeListItem("legalLanguage").title("Legal Language"),
              S.documentTypeListItem(contextDocumentTypeName)
                .title("AI Context")
                .icon(SparklesIcon),
              S.listItem()
                .title("Apple News")
                .icon(MobileDeviceIcon)
                .id("appleNews")
                .child(
                  S.list()
                    .title("Apple News")
                    .items([
                      S.listItem()
                        .title("Settings")
                        .icon(CogIcon)
                        .id("appleNewsSettings")
                        .child(
                          S.document()
                            .schemaType("appleNewsSettings")
                            .documentId("appleNewsSettings"),
                        ),
                      S.documentTypeListItem("appleNewsTheme")
                        .title("Themes")
                        .icon(ColorWheelIcon),
                    ]),
                ),
            ]),
        ),
      ...S.documentTypeListItems().filter(
        (listItem) =>
          !structureExcludedDocumentTypes.includes(
            listItem.getId() as StructureExcludedDocumentType,
          ),
      ),
    ]);

export const defaultDocumentNode: DefaultDocumentNodeResolver = (
  S,
  { schemaType, currentUser },
) => {
  if (
    schemaType === "authorReport" &&
    userHasStudioRole(currentUser, STUDIO_ROLES.businessLeader)
  ) {
    return S.document().views([
      S.view.form(),
      S.view
        .component(AuthorReportView)
        .id("run")
        .title("Run Report")
        .icon(BarChartIcon),
    ]);
  }
  if (schemaType === "article") {
    return S.document().views([
      S.view.form().id("editor").title("Editor"),
      S.view.form().id("write").title("Write").icon(ComposeIcon),
      S.view
        .component(AppleNewsArticleView)
        .id("apple-news")
        .title("Apple News")
        .icon(MobileDeviceIcon),
    ]);
  }
  if (schemaType === "appleNewsTheme") {
    return S.document().views([
      S.view.form(),
      S.view.component(AppleNewsThemePreview).id("preview").title("Preview"),
      S.view
        .component(AppleNewsThemeTools)
        .id("tools")
        .title("Import / Export"),
    ]);
  }
  return S.document();
};
