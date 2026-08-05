// The focused "Write" view splits the article form across two columns. The main
// column carries the copy the writer works in; the remaining metadata fields sit
// in the right rail beside the workflow controls. Order within each list — not
// schema order — determines render order, so the layout is independent of the
// article schema's field ordering.
const MAIN_COLUMN_FIELD_NAMES = [
  "title",
  "slug",
  "bodyCopy",
  "whyThisMatters",
  "summaryDek",
  "mobileSummaryDek",
  "extendedDek",
  "heroImage",
  "topics",
  "tags",
  "accessLevel",
] as const;
const RAIL_FIELD_NAMES = [
  "assignedTo",
  "section",
  "isForFastTrack",
  "thinkpiece",
  "scheduledPublishAt",
  "byline",
  "readingTime",
] as const;

type FormMemberLike = { kind: string; name?: string };

const selectMembersInOrder = <Member extends FormMemberLike>(
  members: Member[],
  fieldNames: readonly string[],
): Member[] =>
  fieldNames.flatMap((name) =>
    members.filter((member) => member.kind === "field" && member.name === name),
  );

export const selectMainColumnMembers = <Member extends FormMemberLike>(
  members: Member[],
): Member[] => selectMembersInOrder(members, MAIN_COLUMN_FIELD_NAMES);

export const selectRailMembers = <Member extends FormMemberLike>(
  members: Member[],
): Member[] => selectMembersInOrder(members, RAIL_FIELD_NAMES);
