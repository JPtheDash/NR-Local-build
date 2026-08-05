import type { CmsContentType } from "@nr/recombee/content-types";
import type { ItemValues } from "@nr/recombee/item-values";
import { mapArticleToItemValues } from "@nr/recombee/map-article";
import { mapEventToItemValues } from "@nr/recombee/map-event";
import { mapMagazineIssueToItemValues } from "@nr/recombee/map-magazine-issue";
import { mapPersonToItemValues } from "@nr/recombee/map-person";
import { mapSeriesToItemValues } from "@nr/recombee/map-series";
import { mapTaxonomyToItemValues } from "@nr/recombee/map-taxonomy";
import { syncItem } from "@nr/recombee/sync-item";
import { NextResponse } from "next/server";

import {
  getCachedArticle,
  getCachedEvent,
  getCachedMagazineIssue,
  getCachedPerson,
  getCachedPodcastSeries,
  getCachedSection,
  getCachedTopic,
  getCachedVideoSeries,
  resolveDoc,
} from "@/lib/cdp/cached-content";
import { withContentRelay } from "@/lib/cdp/with-content-relay";
import { getRecombeeClient, isRecombeeConfigured } from "@/lib/recombee/client";
// Fetch (cache-gated) then map, keeping the doc type paired with its mapper so
// the per-type union never leaks.
const resolveVia = async <T extends { _updatedAt: string }>(
  id: string,
  eventUpdatedAt: string,
  getCached: (id: string) => Promise<T | null>,
  map: (doc: T) => ItemValues,
): Promise<ItemValues | null> => {
  const doc = await resolveDoc(id, eventUpdatedAt, getCached);
  return doc ? map(doc) : null;
};

// An exhaustive switch (not a keyed lookup) keeps the union from leaking and
// avoids a dynamic-index injection sink for the validated cmsContentType.
const resolveContentDoc = (
  id: string,
  cmsContentType: CmsContentType,
  updatedAt: string,
): Promise<ItemValues | null> => {
  switch (cmsContentType) {
    case "article":
      return resolveVia(
        id,
        updatedAt,
        getCachedArticle,
        mapArticleToItemValues,
      );
    case "magazineIssue":
      return resolveVia(
        id,
        updatedAt,
        getCachedMagazineIssue,
        mapMagazineIssueToItemValues,
      );
    case "videoSeries":
      return resolveVia(id, updatedAt, getCachedVideoSeries, (doc) =>
        mapSeriesToItemValues(doc, "videoSeries"),
      );
    case "podcastSeries":
      return resolveVia(id, updatedAt, getCachedPodcastSeries, (doc) =>
        mapSeriesToItemValues(doc, "podcastSeries"),
      );
    case "events":
      return resolveVia(id, updatedAt, getCachedEvent, mapEventToItemValues);
    case "person":
      return resolveVia(id, updatedAt, getCachedPerson, mapPersonToItemValues);
    case "topic":
      return resolveVia(id, updatedAt, getCachedTopic, (doc) =>
        mapTaxonomyToItemValues(doc, "topic"),
      );
    case "section":
      return resolveVia(id, updatedAt, getCachedSection, (doc) =>
        mapTaxonomyToItemValues(doc, "section"),
      );
  }
};

export const POST = withContentRelay(
  {
    isConfigured: isRecombeeConfigured,
    resolve: resolveContentDoc,
    onError: (error, { id, cmsContentType, operation }) => {
      // eslint-disable-next-line no-console
      console.error("Recombee relay failed", {
        id,
        cmsContentType,
        operation,
        error,
      });
      const message = error instanceof Error ? error.message : "Unknown error";
      // 5xx makes RudderStack retry the delivery — the point of this leg.
      return NextResponse.json({ message }, { status: 500 });
    },
  },
  async (event) => {
    await syncItem({
      itemId: event.id,
      operation: event.operation,
      client: getRecombeeClient(),
      resolveItemValues: () =>
        Promise.resolve(event.operation === "upsert" ? event.doc : null),
    });

    return NextResponse.json({
      message: "Synced",
      id: event.id,
      cmsContentType: event.cmsContentType,
      operation: event.operation,
    });
  },
);
