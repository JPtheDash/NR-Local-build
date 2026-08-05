import { TagIcon } from "@sanity/icons/Tag";
import type { StructureBuilder } from "sanity/structure";

import { SANITY_API_VERSION } from "../sanity-api-version";

const TOPIC_SCHEMA_TYPE = "topic";

const topicListFilter = (isL2: boolean): string =>
  `_type == "${TOPIC_SCHEMA_TYPE}" && ${isL2 ? "defined" : "!defined"}(parent) && !(_id in path("drafts.**"))`;

const topicDocumentList = (
  S: StructureBuilder,
  title: string,
  filter: string,
) =>
  S.listItem()
    .title(title)
    .schemaType(TOPIC_SCHEMA_TYPE)
    .child(
      S.documentList()
        .schemaType(TOPIC_SCHEMA_TYPE)
        .title(title)
        .apiVersion(SANITY_API_VERSION)
        .filter(filter)
        .canHandleIntent(
          (intentName, params) =>
            intentName === "edit" && params.type === TOPIC_SCHEMA_TYPE,
        )
        .child((id) =>
          S.document().documentId(id).schemaType(TOPIC_SCHEMA_TYPE),
        ),
    );

export function topicStructureListItem(S: StructureBuilder) {
  return S.listItem()
    .title("Topics")
    .icon(TagIcon)
    .schemaType(TOPIC_SCHEMA_TYPE)
    .child(
      S.list()
        .title("Topics")
        .items([
          topicDocumentList(S, "L1 topics", topicListFilter(false)),
          topicDocumentList(S, "L2 topics", topicListFilter(true)),
          S.listItem()
            .title("All topics")
            .schemaType(TOPIC_SCHEMA_TYPE)
            .child(S.documentTypeList(TOPIC_SCHEMA_TYPE).title("All topics")),
        ]),
    );
}
