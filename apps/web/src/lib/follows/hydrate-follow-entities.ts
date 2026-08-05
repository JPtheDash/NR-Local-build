import { cacheLife } from "next/cache";

import {
  TAG_LABELS_BY_VALUES_QUERY,
  TOPICS_BY_IDS_QUERY,
} from "@nr/sanity/queries";
import { stegaClean } from "next-sanity";

import type { FollowEntity } from "@/lib/follows/follow-entity";
import { sanityFetch } from "@/sanity/live";
import { resolvePersonsByIds } from "@/sanity/resolve-persons-by-ids";

/** Resolves topic ids to display entities, preserving the input order. */
export async function hydrateTopicEntities(
  ids: readonly string[],
): Promise<FollowEntity[]> {
  // sanityFetch tags its reads via cacheTag(), which requires a "use cache"
  // scope — without this the call throws in callers (like route handlers)
  // that have no cache scope of their own. Only the id → display-field
  // hydration is cached; the follow set driving the ids stays per-request.
  "use cache: remote";
  cacheLife("minutes");

  if (ids.length === 0) {
    return [];
  }
  const { data } = await sanityFetch({
    query: TOPICS_BY_IDS_QUERY,
    params: { ids: [...ids] },
    perspective: "published",
    stega: false,
  });
  const byId = new Map(data.map((topic) => [topic._id, topic]));
  return ids.flatMap((id) => {
    const topic = byId.get(id);
    const title = stegaClean(topic?.title ?? "").trim();
    if (!topic || !title) {
      return [];
    }
    const subtitle = stegaClean(topic.description ?? "").trim();
    return [
      {
        targetType: "topic" as const,
        targetId: topic._id,
        title,
        ...(subtitle ? { subtitle } : {}),
      },
    ];
  });
}

/** Resolves person ids to display entities, preserving the input order. */
export async function hydrateAuthorEntities(
  ids: readonly string[],
): Promise<FollowEntity[]> {
  const resolved = await resolvePersonsByIds(ids);
  return resolved.map(({ person, author, image }) => {
    const subtitle = stegaClean(person.role ?? "").trim();
    return {
      targetType: "author" as const,
      targetId: author._id,
      title: author.name,
      ...(subtitle ? { subtitle } : {}),
      ...(image ? { image } : {}),
    };
  });
}

/**
 * Resolves tag values to display entities. Tags are article properties (not
 * documents), so labels are recovered from recent tagged articles; a value
 * without a recoverable label falls back to the value itself.
 */
export async function hydrateTagEntities(
  values: readonly string[],
): Promise<FollowEntity[]> {
  "use cache: remote";
  cacheLife("minutes");

  if (values.length === 0) {
    return [];
  }
  const { data } = await sanityFetch({
    query: TAG_LABELS_BY_VALUES_QUERY,
    params: { values: [...values] },
    perspective: "published",
    stega: false,
  });
  const labelByValue = new Map<string, string>();
  for (const tag of data) {
    const value = stegaClean(tag?.value ?? "").trim();
    const label = stegaClean(tag?.label ?? "").trim();
    if (value && label && !labelByValue.has(value)) {
      labelByValue.set(value, label);
    }
  }
  return values.map((value) => ({
    targetType: "tag" as const,
    targetId: value,
    title: labelByValue.get(value) ?? value,
  }));
}
