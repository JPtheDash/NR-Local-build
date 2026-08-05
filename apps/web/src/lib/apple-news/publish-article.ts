import type { AnfDocument } from "@nr/sanity/lib/apple-news/exporter/anf-types";
import { computeArticleChecksum } from "@nr/sanity/lib/apple-news/exporter/checksum";
import { convertToAppleNewsFormat } from "@nr/sanity/lib/apple-news/exporter/convert-article";
import type { AnfBundleEntry } from "@nr/sanity/lib/apple-news/exporter/registry";
import type { AppleNewsThemeValues } from "@nr/sanity/lib/apple-news/theme-types";

import { env } from "@/env";
import type {
  AppleNewsArticleMetadata,
  AppleNewsArticleResponse,
} from "@/lib/apple-news/api-types";
import type { AppleNewsExportQueryResult } from "@/lib/apple-news/article-query";
import { getDraftId, getPublishedId } from "@sanity/client/csm";

import {
  APPLE_NEWS_EXPORT_QUERY,
  APPLE_NEWS_THEME_BY_NAME_QUERY,
} from "@/lib/apple-news/article-query";
import type { AppleNewsExportBuild } from "@/lib/apple-news/build-article-input";
import {
  buildAppleNewsExport,
  themeValuesFromDoc,
} from "@/lib/apple-news/build-article-input";
import type { AppleNewsClient } from "@/lib/apple-news/client";
import {
  getAppleNewsClient,
  isAppleNewsConfigured,
} from "@/lib/apple-news/config";
import { isNotFoundArticle, isWrongRevision } from "@/lib/apple-news/errors";
import type { MultipartBundle } from "@/lib/apple-news/mime";
import { resolveSectionUrls } from "@/lib/apple-news/resolve-sections";
import type {
  SanityReadClient,
  SanityWriteClient,
} from "@/lib/apple-news/sanity-server-client";
import {
  getAppleNewsReadClient,
  getAppleNewsWriteClient,
} from "@/lib/apple-news/sanity-server-client";

const BUNDLE_FETCH_TIMEOUT_MS = 10_000;

export type AppleNewsPublishState = {
  articleId: string;
  revision: string;
  shareUrl: string;
  createdAt: string;
  modifiedAt: string;
};

export type AppleNewsWorkflowError = {
  ok: false;
  code:
    | "NOT_CONFIGURED"
    | "NOT_PUBLISHED"
    | "REVISION_CONFLICT"
    | "WRITE_TOKEN_MISSING"
    | "PUBLISH_FAILED";
  message: string;
};

export type PublishArticleResult =
  | AppleNewsWorkflowError
  | { ok: true; state: AppleNewsPublishState; skipped?: "in_sync" };

export type PrepareExportResult =
  | AppleNewsWorkflowError
  | {
      ok: true;
      document: AnfDocument;
      documentJson: string;
      bundles: AnfBundleEntry[];
      metadata: AppleNewsArticleMetadata;
      checksum: string;
      stored: {
        articleId: string | undefined;
        checksum: string | undefined;
        state: AppleNewsPublishState;
      };
    };

export type AppleNewsWorkflowDeps = {
  appleNews?: AppleNewsClient;
  readClient?: SanityReadClient;
  writeClient?: SanityWriteClient;
  fetchImpl?: typeof fetch;
};

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

const nonEmpty = (value: string | null | undefined): string | undefined =>
  value === "" || value == null ? undefined : value;

export type AppleNewsClientGuard =
  | { ok: true; appleNews: AppleNewsClient; writeClient: SanityWriteClient }
  | {
      ok: false;
      code: "NOT_CONFIGURED" | "WRITE_TOKEN_MISSING";
      message: string;
    };

export function guardAppleNewsClients(deps: {
  appleNews?: AppleNewsClient;
  writeClient?: SanityWriteClient;
}): AppleNewsClientGuard {
  const appleNews =
    deps.appleNews ??
    (isAppleNewsConfigured() ? getAppleNewsClient() : undefined);
  if (appleNews === undefined) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: "Apple News publishing is not configured on this server.",
    };
  }
  try {
    return {
      ok: true,
      appleNews,
      writeClient: deps.writeClient ?? getAppleNewsWriteClient(),
    };
  } catch (error) {
    return {
      ok: false,
      code: "WRITE_TOKEN_MISSING",
      message: errorMessage(error),
    };
  }
}

const storedState = (
  appleNews: NonNullable<AppleNewsExportQueryResult["article"]>["appleNews"],
): AppleNewsPublishState => ({
  articleId: appleNews?.articleId ?? "",
  revision: appleNews?.revision ?? "",
  shareUrl: appleNews?.shareUrl ?? "",
  createdAt: appleNews?.createdAt ?? "",
  modifiedAt: appleNews?.modifiedAt ?? "",
});

async function resolveThemeValues(
  build: AppleNewsExportBuild,
  readClient: SanityReadClient,
): Promise<Partial<AppleNewsThemeValues> | undefined> {
  if (build.themeNameOverride === undefined) {
    return build.themeValues;
  }
  const themeDoc = await readClient.fetch<Record<string, unknown> | null>(
    APPLE_NEWS_THEME_BY_NAME_QUERY,
    { name: build.themeNameOverride },
  );
  return themeValuesFromDoc(themeDoc) ?? build.themeValues;
}

export async function prepareAppleNewsExport(
  documentId: string,
  deps: AppleNewsWorkflowDeps = {},
): Promise<PrepareExportResult> {
  const readClient = deps.readClient ?? getAppleNewsReadClient();
  const publishedId = getPublishedId(documentId);
  const { article, settings } =
    await readClient.fetch<AppleNewsExportQueryResult>(
      APPLE_NEWS_EXPORT_QUERY,
      { id: publishedId },
    );
  if (article == null) {
    return {
      ok: false,
      code: "NOT_PUBLISHED",
      message: "Publish the article in Sanity first.",
    };
  }
  const build = buildAppleNewsExport({
    article,
    settings,
    siteUrl: env.NEXT_PUBLIC_SITE_URL ?? "",
  });
  const { document, bundles } = convertToAppleNewsFormat({
    article: build.article,
    theme: await resolveThemeValues(build, readClient),
    settings: build.settings,
    options: build.options,
  });
  const sectionUrls = resolveSectionUrls({
    manualSections: article.appleNews?.sections,
    useAutomationSections: article.appleNews?.useAutomationSections,
    topicIds: build.topicIds,
    sectionId: build.sectionId,
    rules: settings?.automationRules ?? [],
  });
  // Spread order matters: resolved sections must win over editor-typed customMetadata keys.
  const metadata: AppleNewsArticleMetadata = {
    data: {
      ...build.metadataData,
      ...(sectionUrls.length === 0
        ? {}
        : {
            links: {
              sections: sectionUrls.toSorted((a, b) => a.localeCompare(b)),
            },
          }),
    },
  };
  const documentJson = JSON.stringify(document);
  const checksum = computeArticleChecksum(
    documentJson,
    JSON.stringify(metadata),
    bundles.map((bundle) => bundle.sourceUrl),
  );
  return {
    ok: true,
    document,
    documentJson,
    bundles,
    metadata,
    checksum,
    stored: {
      articleId: nonEmpty(article.appleNews?.articleId),
      checksum: nonEmpty(article.appleNews?.checksum),
      state: storedState(article.appleNews),
    },
  };
}

async function fetchBundleBuffers(
  bundles: AnfBundleEntry[],
  fetchImpl: typeof fetch,
): Promise<MultipartBundle[]> {
  return Promise.all(
    bundles.map(async ({ filename, sourceUrl }) => {
      const response = await fetchImpl(sourceUrl, {
        signal: AbortSignal.timeout(BUNDLE_FETCH_TIMEOUT_MS),
      });
      if (!response.ok) {
        throw new Error(
          `Failed to fetch bundle asset ${filename} (${String(response.status)})`,
        );
      }
      const data = Buffer.from(await response.arrayBuffer());
      return { name: filename, filename, data };
    }),
  );
}

const buildStateSet = (
  state: AppleNewsPublishState,
  checksum: string,
): Record<string, string> => ({
  "appleNews.articleId": state.articleId,
  "appleNews.revision": state.revision,
  "appleNews.shareUrl": state.shareUrl,
  "appleNews.createdAt": state.createdAt,
  "appleNews.modifiedAt": state.modifiedAt,
  "appleNews.checksum": checksum,
});

const EMPTY_STATE: AppleNewsPublishState = {
  articleId: "",
  revision: "",
  shareUrl: "",
  createdAt: "",
  modifiedAt: "",
};

const STATE_FIELD_PATHS = Object.keys(buildStateSet(EMPTY_STATE, ""));

async function clearStoredState(
  writeClient: SanityWriteClient,
  publishedId: string,
): Promise<void> {
  const operations = { unset: STATE_FIELD_PATHS };
  await Promise.allSettled([
    writeClient.patch(publishedId, operations).commit(),
    writeClient.patch(getDraftId(publishedId), operations).commit(),
  ]);
}

async function writeBackState(
  writeClient: SanityWriteClient,
  publishedId: string,
  state: AppleNewsPublishState,
  checksum: string,
): Promise<void> {
  const operations = {
    set: buildStateSet(state, checksum),
    unset: ["appleNews.deletedAt"],
  };
  await writeClient.patch(publishedId, operations).commit();
  // The draft mirrors the state so an open Studio form doesn't show stale values.
  await writeClient
    .patch(getDraftId(publishedId), operations)
    .commit()
    .catch(() => null);
}

const stateFromResponse = (
  response: AppleNewsArticleResponse,
): AppleNewsPublishState => ({
  articleId: response.data.id,
  revision: response.data.revision,
  shareUrl: response.data.shareUrl,
  createdAt: response.data.createdAt,
  modifiedAt: response.data.modifiedAt,
});

type PushInput = {
  articleJson: string;
  metadata: AppleNewsArticleMetadata;
  bundles: MultipartBundle[];
};

const REVISION_CONFLICT: AppleNewsWorkflowError = {
  ok: false,
  code: "REVISION_CONFLICT",
  message:
    "The Apple News article changed since the last sync. Try publishing again.",
};

async function pushToAppleNews(
  appleNews: AppleNewsClient,
  writeClient: SanityWriteClient,
  publishedId: string,
  storedArticleId: string | undefined,
  input: PushInput,
): Promise<AppleNewsArticleResponse | AppleNewsWorkflowError> {
  try {
    if (storedArticleId === undefined) {
      return await appleNews.createArticle(input);
    }
    try {
      const current = await appleNews.getArticle(storedArticleId);
      return await appleNews.updateArticle(storedArticleId, {
        ...input,
        revision: current.data.revision,
      });
    } catch (error) {
      if (isWrongRevision(error)) {
        return REVISION_CONFLICT;
      }
      if (!isNotFoundArticle(error)) {
        throw error;
      }
      // The article was deleted on Apple's side; reset and recreate once.
      await clearStoredState(writeClient, publishedId);
      return await appleNews.createArticle(input);
    }
  } catch (error) {
    return { ok: false, code: "PUBLISH_FAILED", message: errorMessage(error) };
  }
}

export async function publishArticleToAppleNews(
  documentId: string,
  deps: AppleNewsWorkflowDeps = {},
): Promise<PublishArticleResult> {
  const guard = guardAppleNewsClients(deps);
  if (!guard.ok) {
    return guard;
  }
  const prepared = await prepareAppleNewsExport(documentId, deps);
  if (!prepared.ok) {
    return prepared;
  }
  const { documentJson, bundles, metadata, checksum, stored } = prepared;
  if (stored.articleId !== undefined && stored.checksum === checksum) {
    return { ok: true, skipped: "in_sync", state: stored.state };
  }
  let bundleParts: MultipartBundle[];
  try {
    bundleParts = await fetchBundleBuffers(bundles, deps.fetchImpl ?? fetch);
  } catch (error) {
    return { ok: false, code: "PUBLISH_FAILED", message: errorMessage(error) };
  }
  const publishedId = getPublishedId(documentId);
  const pushed = await pushToAppleNews(
    guard.appleNews,
    guard.writeClient,
    publishedId,
    stored.articleId,
    { articleJson: documentJson, metadata, bundles: bundleParts },
  );
  if ("ok" in pushed) {
    return pushed;
  }
  const state = stateFromResponse(pushed);
  await writeBackState(guard.writeClient, publishedId, state, checksum);
  return { ok: true, state };
}
