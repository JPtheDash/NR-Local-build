import { TagIcon } from "@sanity/icons/Tag";
import { defineArrayMember, defineField, defineType } from "sanity";
import type { CustomValidator, ObjectMember, SanityDocument } from "sanity";
import {
  defineIncomingReferenceDecoration,
  isIncomingReferenceCreation,
} from "sanity/structure";

import { TOPIC_HUB_PRESENTATIONS } from "../lib/hub/hub-layout";
import { SANITY_API_VERSION } from "../lib/sanity-api-version";

const publishedDocumentId = (documentId: string | undefined): string =>
  documentId?.replace(/^drafts\./, "") ?? "";

/**
 * Newsletter and logo belong to L1 topics only — an L2 topic is never a
 * listing destination in its own right, so it never renders the series layout.
 */
export const isL2Topic = (document: SanityDocument | undefined): boolean =>
  document?.parent != null;

/**
 * `hidden` only hides a field in the Studio, it does not clear it. A topic that
 * was an L1 with a newsletter and later gained a parent keeps the value
 * invisibly, and a query that does not guard on `!defined(parent)` would render
 * the series layout with a working sign-up for the wrong newsletter. Warn
 * rather than error so an editor is not blocked by state they cannot see.
 */
const warnWhenSetOnL2Topic =
  (label: string): CustomValidator<unknown> =>
  (value, context) =>
    value != null && isL2Topic(context.document)
      ? `${label} applies to top-level topics only. This topic has a parent, so the value is ignored on the front end — clear it to avoid confusion.`
      : true;

const isL1TopicForm = (members: readonly ObjectMember[]): boolean => {
  const parentMember = members.find(
    (member) => member.kind === "field" && member.name === "parent",
  );

  return parentMember?.kind !== "field" || parentMember.field.value == null;
};

type IncomingReferenceInitialValue = Parameters<
  typeof isIncomingReferenceCreation
>[0];

export const topic = defineType({
  type: "document",
  name: "topic",
  title: "Topic",
  icon: TagIcon,
  initialValue: (params: Record<string, unknown> | undefined) => {
    const initialValue = params as IncomingReferenceInitialValue;

    if (isIncomingReferenceCreation(initialValue)) {
      return {
        parent: initialValue.reference,
      };
    }

    return {};
  },
  renderMembers: (members) => [
    ...members,
    ...(isL1TopicForm(members)
      ? [
          defineIncomingReferenceDecoration({
            name: "l2Topics",
            title: "L2 Topics",
            description: "L2 topics nested under this L1 topic.",
            types: [{ type: "topic", title: "L2 Topic" }],
            filter: "defined(parent)",
          }),
        ]
      : []),
  ],
  fields: [
    defineField({
      type: "string",
      name: "title",
      title: "Title",
      validation: (e) => e.required(),
    }),
    defineField({
      type: "slug",
      name: "slug",
      title: "Slug",
      options: {
        source: "title",
      },
      validation: (e) => e.required(),
    }),
    defineField({ type: "text", name: "description", title: "Description" }),
    defineField({
      type: "string",
      name: "presentation",
      title: "Hub Page Layout",
      description:
        "How this topic's hub page is laid out. “Section — Expandable Stories” presents the topic as though it were a section, leading with a standard card package and listing stories that expand to the full article in place.",
      options: { list: [...TOPIC_HUB_PRESENTATIONS], layout: "radio" },
      initialValue: "default",
    }),
    defineField({
      type: "array",
      name: "featuredStories",
      title: "Featured Stories",
      description:
        "Handpicks the stories leading this topic's listing page. Leave empty to show the three most recent. Pick fewer than three and the remaining slots fill with the next most recent stories.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "article" }] })],
      validation: (e) => e.max(3).unique(),
    }),
    defineField({
      type: "newsletterContentPackage",
      name: "newsletterPackage",
      title: "Newsletter Package",
      description:
        "The newsletters promoted on this topic's listing page. Leave empty to hide the section.",
    }),
    defineField({
      type: "image",
      name: "logo",
      title: "Logo",
      description:
        "Wordmark shown in place of the title on this topic's listing page. Leave empty to show the title as text instead.",
      hidden: ({ document }) => isL2Topic(document),
      validation: (e) => e.custom(warnWhenSetOnL2Topic("A logo")).warning(),
      fields: [
        defineField({
          type: "string",
          name: "alt",
          title: "Alternative Text",
          description:
            "Describes the wordmark for screen readers. Usually just the topic name.",
          validation: (e) => e.required(),
        }),
      ],
    }),
    defineField({
      type: "reference",
      name: "newsletter",
      title: "Newsletter",
      description:
        "The newsletter for this L1 topic. When set, the topic listing page uses the series layout with a sign-up form instead of the topic layout. Queries must guard on `!defined(parent)` — the value survives a topic later becoming an L2.",
      to: [{ type: "newsletter" }],
      hidden: ({ document }) => isL2Topic(document),
      validation: (e) =>
        e.custom(warnWhenSetOnL2Topic("A newsletter")).warning(),
    }),
    defineField({
      type: "boolean",
      name: "hideOnFrontend",
      title: "Hide on Frontend",
      description:
        "When on, this topic is completely hidden from nationalreview.com — including article tags, navigation menus, home page packages, and a member's own Manage Following list. Does not affect Apple News.",
      initialValue: false,
    }),
    defineField({
      type: "reference",
      name: "parent",
      title: "Parent L1 Topic",
      description:
        "Leave empty for an L1 topic. L2 topics must reference their parent L1 topic.",
      to: [{ type: "topic" }],
      options: {
        filter: ({ document }) => {
          const publishedId = publishedDocumentId(document._id);

          return {
            filter:
              "!defined(parent) && _id != $publishedId && _id != $draftId",
            params: {
              publishedId,
              draftId: publishedId.length > 0 ? `drafts.${publishedId}` : "",
            },
          };
        },
      },
      validation: (rule) =>
        rule.custom(async (parentRef, context) => {
          const parentId = parentRef?._ref;

          if (parentId == null || parentId.length === 0) {
            return true;
          }

          const documentId = publishedDocumentId(context.document?._id);

          if (parentId === documentId && documentId != null) {
            return "A topic cannot be its own parent.";
          }

          const client = context.getClient({ apiVersion: SANITY_API_VERSION });
          const parent = await client.fetch<{ hasParent: boolean } | null>(
            `*[_id == $id][0]{ "hasParent": defined(parent) }`,
            { id: parentId },
          );

          if (parent == null) {
            return "Parent L1 topic was not found.";
          }

          if (parent.hasParent) {
            return "Topics can only be nested one level deep. Choose an L1 topic as the parent.";
          }

          return true;
        }),
    }),
  ],
  preview: {
    select: {
      title: "title",
      parentTitle: "parent.title",
      hideOnFrontend: "hideOnFrontend",
    },
    prepare: ({
      title,
      parentTitle,
      hideOnFrontend,
    }: {
      title?: string;
      parentTitle?: string;
      hideOnFrontend?: boolean;
    }) => ({
      title,
      subtitle: `${
        parentTitle != null && parentTitle.length > 0
          ? `L2 · ${parentTitle}`
          : "L1"
      }${hideOnFrontend ? " · Hidden" : ""}`,
    }),
  },
});
