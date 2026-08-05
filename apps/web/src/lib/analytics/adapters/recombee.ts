import type * as RecombeeJs from "recombee-js-api-client";

import { env } from "@/env";

import type { LaneAdapter, TrackPayload } from "./types";

type RecombeeClient = InstanceType<typeof RecombeeJs.ApiClient>;

const databaseId = env.NEXT_PUBLIC_RECOMBEE_DATABASE_ID;
const publicToken = env.NEXT_PUBLIC_RECOMBEE_PUBLIC_TOKEN;
const region = env.NEXT_PUBLIC_RECOMBEE_REGION;

// The SDK is loaded on first use so it stays out of the initial bundle.
let modulePromise: Promise<typeof RecombeeJs> | undefined;
let clientPromise: Promise<RecombeeClient> | undefined;

function loadModule(): Promise<typeof RecombeeJs> {
  modulePromise ??= import("recombee-js-api-client");
  return modulePromise;
}

async function getClient(): Promise<RecombeeClient | undefined> {
  if (!databaseId || !publicToken) {
    return undefined;
  }
  const id = databaseId;
  const token = publicToken;
  clientPromise ??= loadModule().then(
    ({ ApiClient }) => new ApiClient(id, token, region ? { region } : {}),
  );
  return clientPromise;
}

function readString(properties: Record<string, unknown>, key: string) {
  const value = properties[key];
  return typeof value === "string" ? value : undefined;
}

// Read depth and watch progress are portions, not repeated detail views:
// SetViewPortion feeds Recombee's models directly and each new watermark
// updates the portion for the same (user, item, session).
const VIEW_PORTION_EVENT_TYPES = new Set<string>([
  "read_depth_watermark",
  "video_progress_watermark",
]);

// A fresh session per page load lets a later re-read or re-watch record its
// own portion instead of overwriting the previous session's.
let viewPortionSessionId: string | undefined;

function getViewPortionSessionId(): string {
  viewPortionSessionId ??= crypto.randomUUID();
  return viewPortionSessionId;
}

function readPortion(properties: Record<string, unknown>): number | undefined {
  const { depth, progress } = properties;
  const percent = typeof depth === "number" ? depth : progress;
  if (typeof percent !== "number") {
    return undefined;
  }
  return Math.min(Math.max(percent / 100, 0), 1);
}

function readTimeSpent(
  properties: Record<string, unknown>,
): number | undefined {
  const value = properties.timeSpentSeconds;
  return typeof value === "number" && value > 0 ? value : undefined;
}

// Follow target ids that double as Recombee item ids (Sanity _ids). Tags are
// item segments — there is no item to report a click on.
const RECOMBEE_ITEM_TARGET_TYPES = new Set<string>([
  "author",
  "topic",
  "section",
  "article",
]);

// An attributed follow tells Recombee its recommendation was acted on; the
// follow sets themselves sync server-side as user properties, so unattributed
// toggles send nothing.
async function sendFollowToggled(
  payload: TrackPayload,
  userId: string,
): Promise<void> {
  const targetId = readString(payload.properties, "targetId");
  const targetType = readString(payload.properties, "targetType");
  const recommId = readString(payload.properties, "recommId");
  if (
    !recommId ||
    !targetId ||
    !targetType ||
    payload.properties.active !== true ||
    !RECOMBEE_ITEM_TARGET_TYPES.has(targetType)
  ) {
    return;
  }
  const client = await getClient();
  if (!client) {
    return;
  }
  const { AddBookmark } = await loadModule();
  await client.send(
    new AddBookmark(userId, targetId, { cascadeCreate: true, recommId }),
  );
}

async function send(payload: TrackPayload, userId: string): Promise<void> {
  if (payload.type === "follow_toggled") {
    return sendFollowToggled(payload, userId);
  }

  const itemId = readString(payload.properties, "articleId");
  if (!itemId) {
    return;
  }
  const client = await getClient();
  if (!client) {
    return;
  }
  const recommId = readString(payload.properties, "recommId");

  if (VIEW_PORTION_EVENT_TYPES.has(payload.type)) {
    const portion = readPortion(payload.properties);
    if (portion === undefined) {
      return;
    }
    const { SetViewPortion } = await loadModule();
    const timeSpent = readTimeSpent(payload.properties);
    await client.send(
      new SetViewPortion(userId, itemId, portion, {
        cascadeCreate: true,
        recommId,
        sessionId: getViewPortionSessionId(),
        ...(timeSpent === undefined ? {} : { timeSpent }),
      }),
    );
    return;
  }

  const { AddDetailView } = await loadModule();
  await client.send(
    new AddDetailView(userId, itemId, {
      cascadeCreate: true,
      recommId,
    }),
  );
}

/** Client-direct send-only public token — carries the high-volume watermark stream. */
export function createRecombeeAdapter(): LaneAdapter {
  return {
    lane: "recombee",
    isConfigured: () => Boolean(databaseId && publicToken),
    deliver(payload, identity) {
      void send(payload, identity.id).catch(() => {
        // Best-effort: analytics delivery must never surface into the UI.
      });
    },
  };
}
