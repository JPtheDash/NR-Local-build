import {
  Badge,
  Box,
  Button,
  Card,
  Dialog,
  Flex,
  Spinner,
  Stack,
  Text,
  useToast,
} from "@sanity/ui";
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import type { CSSProperties } from "react";
import { useClient, useCurrentUser, useWorkspace } from "sanity";
import { useRouter } from "sanity/router";
import {
  canUseOffRampStage,
  evaluateWorkflowStageGating,
  fetchWorkflowDefinition,
  getOffRampDisabledTitle,
  performWorkflowTransition,
  userHasWorkflowRoleAccess,
} from "@sanity-labs/workflow-kit/engine";
import type {
  WorkflowAssignmentValue,
  WorkflowDefinition,
  WorkflowTransitionRole,
  WorkflowTransitionStage,
} from "@sanity-labs/workflow-kit/engine";
import { useWorkflowProjectUsers } from "@sanity-labs/workflow-kit/studio";
import type {
  WorkflowProjectAclEntry,
  WorkflowProjectUser,
} from "@sanity-labs/workflow-kit/studio";
import type { SanityClient } from "sanity";

import {
  ARTICLE_STAGE_SLUGS,
  isArticleStageOnPath,
} from "../lib/workflow/article-workflow";
import {
  fetchDocumentValidationErrors,
  MAX_VALIDATION_ERRORS_SHOWN,
} from "../lib/workflow/document-validation";
import { applyScheduleForTransition } from "../lib/workflow/schedule-publishing";
import { SANITY_API_VERSION } from "../lib/sanity-api-version";
import { PublishDateDialog } from "./publish-date-dialog";

const WORKFLOW_DOCUMENT_TYPE = "article";
const SCHEDULED_SLUG = ARTICLE_STAGE_SLUGS.scheduled;
const PUBLISHED_SLUG = ARTICLE_STAGE_SLUGS.published;
const PROOF_SLUG = ARTICLE_STAGE_SLUGS.proof;
const FINAL_PRODUCTION_SLUG = ARTICLE_STAGE_SLUGS.finalProduction;
const PAGE_SIZE = 200;
const DRAFT_PREFIX = "drafts.";
// Editors' board starts at Review (per editorial); Draft is hidden from the
// board's columns, and drafts stay accessible via the normal desk.
const DRAFT_SLUG = ARTICLE_STAGE_SLUGS.draft;
const HIDDEN_STAGE_SLUGS = new Set<string>([DRAFT_SLUG]);
// Sections not flagged for their own row (and section-less articles) collapse
// into a single generic "Article" row.
const GENERIC_SECTION_ROW = "__article__";
const GENERIC_SECTION_LABEL = "Article";
const EXCLUDED_SECTION_TITLES = new Set<string>(["Books"]);
const LIVE_REFRESH_DEBOUNCE_MS = 1000;
// How often the board re-evaluates time-based state (a scheduled card slipping
// past its publish time) without waiting for a document mutation.
const NOW_TICK_MS = 60_000;
const REQUIRED_FIELDS_OK_COLOR = "#86efac";
const REQUIRED_FIELDS_MISSING_COLOR = "#ef4444";
const INDICATOR_BADGE_STYLE: CSSProperties = {
  borderRadius: 3,
  display: "inline-flex",
  justifyContent: "center",
  minWidth: 100,
  paddingLeft: 8,
  paddingRight: 8,
};

type RawArticle = {
  _id: string;
  _updatedAt: string;
  status: string | null;
  title: string | null;
  sectionId: string | null;
  sectionTitle: string | null;
  sectionRequiresProof: boolean;
  author: string | null;
  isForFastTrack: boolean | null;
  scheduledPublishAt: string | null;
  // Cheap readiness check projected by GROQ; the full validateDocument gate runs
  // only at publish time.
  hasRequiredFields: boolean;
  assignments?: WorkflowAssignmentValue[];
  statuses?: { completedAt?: string; statusSlug?: string }[];
  pendingTransitionReason?: string;
};

// `_id` is normalised to the published (base) id so a doc keys consistently
// across the drafts/published perspectives; `draftId` is the id we mutate.
type WorkflowArticle = RawArticle & {
  draftId: string;
};

const LANE_PROJECTION = `{
  _id,
  _updatedAt,
  status,
  title,
  "sectionId": section._ref,
  "sectionTitle": section->title,
  "sectionRequiresProof": coalesce(section->editorialWorkflow.requiresProof, false),
  "author": coalesce(byline.customByline, byline.authors[0]->displayNameByline, byline.authors[0]->legalName),
  isForFastTrack,
  scheduledPublishAt,
  "hasRequiredFields": defined(articleType) && defined(title) && defined(topics) && count(topics) > 0 && select(
    articleType == "article" => defined(heroImage) && defined(byline) && defined(section),
    articleType == "video" => (defined(featuredVideo.url) || defined(featuredVideo.file.asset)) && defined(heroImage) && defined(summaryDek),
    articleType == "podcast" => defined(podcastSeries) && defined(summaryDek) && defined(simplecastPodcast.simplecastEpisodeId) && defined(simplecastPodcast.simplecastMp3Url),
    true
  ),
  assignments,
  statuses,
  pendingTransitionReason
}`;

type LaneKind = "status" | "offRamp" | "published";

type Lane = {
  slug: string;
  label: string;
  color: string | null;
  kind: LaneKind;
  stage: WorkflowTransitionStage | null;
};

type LaneData = {
  items: WorkflowArticle[];
  total: number;
  loadingMore: boolean;
};

// Swim-lane rows. Only sections flagged with their own board row get a row;
// everything else (including section-less docs) falls into a trailing generic
// "Article" row.
type SectionRow = {
  id: string;
  title: string;
  // Whether this row's section sends articles through Proof. The generic
  // "Article" row mixes sections, so it's treated as applicable (true).
  requiresProof: boolean;
};

type SectionConfig = SectionRow & { hasOwnBoardRow: boolean };

type GateContext = {
  aclData: WorkflowProjectAclEntry[];
  projectUsers: WorkflowProjectUser[];
  usersLoaded: boolean;
  currentUserEmail: string | null;
  currentUserSanityId: string | null;
  workflowRoles: WorkflowTransitionRole[];
};

type RoleGateResult = { allowed: true } | { allowed: false; reason: string };

type PendingAction = {
  // "publishDate" collects the required Publish Date before moving to Scheduled;
  // "publish" confirms an immediate publish.
  kind: "publishDate" | "publish";
  article: WorkflowArticle;
  fromSlug: string;
  toSlug: string;
};

type BoardState =
  | { phase: "loading" }
  | { phase: "error"; message: string }
  | {
      phase: "ready";
      definition: WorkflowDefinition;
      laneData: Record<string, LaneData>;
      sections: SectionRow[];
      excludedSectionIds: ReadonlySet<string>;
      movingIds: ReadonlySet<string>;
    };

type BoardAction =
  | {
      type: "loaded";
      definition: WorkflowDefinition;
      laneData: Record<string, LaneData>;
      sections: SectionRow[];
      excludedSectionIds: ReadonlySet<string>;
    }
  | { type: "failed"; message: string }
  | { type: "setLoadingMore"; slug: string; loading: boolean }
  | {
      type: "appendPage";
      slug: string;
      items: WorkflowArticle[];
      total: number;
    }
  | { type: "setTotals"; totals: Record<string, number> }
  | { type: "moving"; id: string; moving: boolean }
  | {
      type: "moveCard";
      article: WorkflowArticle;
      fromSlug: string;
      toSlug: string;
    }
  | {
      type: "revertMove";
      article: WorkflowArticle;
      fromSlug: string;
      toSlug: string;
    };

const baseIdOf = (id: string) =>
  id.startsWith(DRAFT_PREFIX) ? id.slice(DRAFT_PREFIX.length) : id;

const normalizeArticle = (raw: RawArticle): WorkflowArticle => {
  const baseId = baseIdOf(raw._id);
  return {
    ...raw,
    _id: baseId,
    draftId: `${DRAFT_PREFIX}${baseId}`,
  };
};

// A stage column may not apply to a given article: only sections flagged for
// Proof use it, and ASAP articles skip Scheduled (see resolveArticleStageSlugs).
// Returns a reason when the target stage is off the article's path, otherwise null.
const offPathReason = (
  targetSlug: string,
  article: WorkflowArticle,
): string | null => {
  if (
    isArticleStageOnPath(targetSlug, {
      sectionRequiresProof: article.sectionRequiresProof,
      isForFastTrack: article.isForFastTrack,
    })
  ) {
    return null;
  }
  if (targetSlug === PROOF_SLUG) {
    return "Proof applies only to sections configured for it. Enable “Send articles through the Proof stage” on this article’s section.";
  }
  if (targetSlug === SCHEDULED_SLUG) {
    return "ASAP articles skip Scheduled. Turn off ASAP to schedule this article.";
  }
  return "This stage is not part of this article's workflow.";
};

const laneKindForStage = (slug: string): LaneKind => {
  if (slug === PUBLISHED_SLUG) {
    return "published";
  }
  return "status";
};

const buildLanes = (definition: WorkflowDefinition): Lane[] => {
  const stageLanes = (definition.stages ?? [])
    .filter((stage) => !HIDDEN_STAGE_SLUGS.has(stage.slug ?? ""))
    .map((stage): Lane => ({
      slug: stage.slug ?? "",
      label: stage.label ?? stage.slug ?? "Untitled",
      color: stage.color ?? null,
      kind: laneKindForStage(stage.slug ?? ""),
      stage,
    }));
  const offRampLanes = (definition.offRamps ?? []).map((stage): Lane => ({
    slug: stage.slug ?? "",
    label: stage.label ?? stage.slug ?? "Untitled",
    color: stage.color ?? null,
    kind: "offRamp",
    stage,
  }));
  return [...stageLanes, ...offRampLanes];
};

const buildStageBySlug = (
  definition: WorkflowDefinition,
): Map<string, WorkflowTransitionStage> => {
  const map = new Map<string, WorkflowTransitionStage>();
  for (const stage of [
    ...(definition.stages ?? []),
    ...(definition.offRamps ?? []),
  ]) {
    if (stage.slug) {
      map.set(stage.slug, stage);
    }
  }
  return map;
};

type LaneQuery = {
  client: SanityClient;
  filter: string;
  params: Record<string, unknown>;
};

type PerspectiveClients = { raw: SanityClient; published: SanityClient };

// Published reads the published perspective (live docs), bounded to the last 24h
// so the archive (which can be very large) never loads into the board. Every
// other lane reads raw, restricted to drafts (the editorial working set).
const buildLaneQuery = (lane: Lane, clients: PerspectiveClients): LaneQuery => {
  if (lane.kind === "published") {
    return {
      client: clients.published,
      filter: `_type == $type && dateTime(_updatedAt) > dateTime(now()) - 60 * 60 * 24`,
      params: {},
    };
  }
  return {
    client: clients.raw,
    filter: `_type == $type && _id in path("drafts.**") && status == $slug`,
    params: { slug: lane.slug },
  };
};

const fetchLanePage = async (
  query: LaneQuery,
  start: number,
  limit: number,
): Promise<{ total: number; items: WorkflowArticle[] }> => {
  const groq = `{
    "total": count(*[${query.filter}]),
    "items": *[${query.filter}] | order(_updatedAt desc, _id asc) [$start...$end] ${LANE_PROJECTION}
  }`;
  const result = await query.client.fetch<{
    total: number;
    items: RawArticle[];
  }>(groq, {
    type: WORKFLOW_DOCUMENT_TYPE,
    start,
    end: start + limit,
    ...query.params,
  });
  return {
    total: result.total,
    items: result.items.map((raw) => normalizeArticle(raw)),
  };
};

const fetchSectionConfigs = async (
  client: SanityClient,
): Promise<SectionConfig[]> => {
  const rows = await client.fetch<
    {
      id: string;
      title: string | null;
      hasOwnBoardRow: boolean | null;
      requiresProof: boolean | null;
    }[]
  >(
    `*[_type == "section" && !(_id in path("drafts.**"))]{ "id": _id, title, "hasOwnBoardRow": coalesce(editorialWorkflow.hasOwnBoardRow, false), "requiresProof": coalesce(editorialWorkflow.requiresProof, false) } | order(title asc)`,
  );
  return rows
    .filter((row): row is SectionConfig => Boolean(row.title))
    .map((row) => ({
      id: row.id,
      title: row.title,
      hasOwnBoardRow: Boolean(row.hasOwnBoardRow),
      requiresProof: Boolean(row.requiresProof),
    }));
};

const setScheduledPublishAt = (
  client: SanityClient,
  draftId: string,
  scheduledPublishAt: string,
): Promise<unknown> =>
  client.patch(draftId).set({ scheduledPublishAt }).commit();

const publishArticle = (
  client: SanityClient,
  article: WorkflowArticle,
): Promise<unknown> =>
  client.action({
    actionType: "sanity.action.document.publish",
    draftId: article.draftId,
    publishedId: article._id,
  });

const removeFromLane = (
  laneData: Record<string, LaneData>,
  slug: string,
  id: string,
): Record<string, LaneData> => {
  const lane = laneData[slug];
  if (!lane) {
    return laneData;
  }
  return {
    ...laneData,
    [slug]: {
      ...lane,
      items: lane.items.filter((article) => article._id !== id),
      total: Math.max(0, lane.total - 1),
    },
  };
};

const addToLane = (
  laneData: Record<string, LaneData>,
  slug: string,
  article: WorkflowArticle,
): Record<string, LaneData> => {
  const lane = laneData[slug];
  if (!lane) {
    return laneData;
  }
  return {
    ...laneData,
    [slug]: {
      ...lane,
      items: [
        article,
        ...lane.items.filter((existing) => existing._id !== article._id),
      ],
      total: lane.total + 1,
    },
  };
};

const evaluateOffRampRoleGate = (
  lane: Lane,
  ctx: GateContext,
): RoleGateResult => {
  const allowedRoles = lane.stage?.allowedRoles;
  if (lane.kind !== "offRamp" || !allowedRoles || allowedRoles.length === 0) {
    return { allowed: true };
  }
  if (!ctx.usersLoaded) {
    return { allowed: true };
  }
  const allowed = canUseOffRampStage({
    aclData: ctx.aclData,
    allowedRoles,
    currentUserEmail: ctx.currentUserEmail,
    currentUserSanityId: ctx.currentUserSanityId,
    projectUsers: ctx.projectUsers,
    workflowRoles: ctx.workflowRoles,
  });
  return allowed
    ? { allowed: true }
    : {
        allowed: false,
        reason: getOffRampDisabledTitle({
          allowedRoles,
          workflowRoles: ctx.workflowRoles,
        }),
      };
};

const userCanOverrideGating = (
  sourceStage: WorkflowTransitionStage,
  ctx: GateContext,
): boolean => {
  const overrideRoles = sourceStage.gatingOverrideRoles;
  if (
    !overrideRoles ||
    overrideRoles.length === 0 ||
    !ctx.currentUserSanityId
  ) {
    return false;
  }
  return userHasWorkflowRoleAccess({
    aclData: ctx.aclData,
    currentUserEmail: ctx.currentUserEmail,
    currentUserSanityId: ctx.currentUserSanityId,
    projectUsers: ctx.projectUsers,
    requestedWorkflowRoleSlugs: overrideRoles,
    workflowRoles: ctx.workflowRoles,
  });
};

const computeRoleDenials = (
  lanes: Lane[],
  ctx: GateContext,
): Map<string, string> => {
  const denials = new Map<string, string>();
  for (const lane of lanes) {
    const result = evaluateOffRampRoleGate(lane, ctx);
    if (!result.allowed) {
      denials.set(lane.slug, result.reason);
    }
  }
  return denials;
};

const boardReducer = (state: BoardState, action: BoardAction): BoardState => {
  if (action.type === "loaded") {
    return {
      phase: "ready",
      definition: action.definition,
      laneData: action.laneData,
      sections: action.sections,
      excludedSectionIds: action.excludedSectionIds,
      movingIds: new Set(),
    };
  }
  if (action.type === "failed") {
    return { phase: "error", message: action.message };
  }
  if (state.phase !== "ready") {
    return state;
  }
  if (action.type === "setLoadingMore") {
    const lane = state.laneData[action.slug];
    if (!lane) {
      return state;
    }
    return {
      ...state,
      laneData: {
        ...state.laneData,
        [action.slug]: { ...lane, loadingMore: action.loading },
      },
    };
  }
  if (action.type === "appendPage") {
    const lane = state.laneData[action.slug];
    if (!lane) {
      return state;
    }
    const seen = new Set(lane.items.map((article) => article._id));
    const fresh = action.items.filter((article) => !seen.has(article._id));
    return {
      ...state,
      laneData: {
        ...state.laneData,
        [action.slug]: {
          items: [...lane.items, ...fresh],
          total: action.total,
          loadingMore: false,
        },
      },
    };
  }
  if (action.type === "setTotals") {
    const laneData = { ...state.laneData };
    for (const [slug, total] of Object.entries(action.totals)) {
      const lane = laneData[slug];
      if (lane) {
        laneData[slug] = { ...lane, total };
      }
    }
    return { ...state, laneData };
  }
  if (action.type === "moving") {
    const movingIds = new Set(state.movingIds);
    if (action.moving) {
      movingIds.add(action.id);
    } else {
      movingIds.delete(action.id);
    }
    return { ...state, movingIds };
  }
  if (action.type === "moveCard") {
    const withoutSource = removeFromLane(
      state.laneData,
      action.fromSlug,
      action.article._id,
    );
    const laneData = addToLane(withoutSource, action.toSlug, {
      ...action.article,
      status: action.toSlug,
    });
    return { ...state, laneData };
  }
  if (action.type === "revertMove") {
    const withoutTarget = removeFromLane(
      state.laneData,
      action.toSlug,
      action.article._id,
    );
    const laneData = addToLane(withoutTarget, action.fromSlug, action.article);
    return { ...state, laneData };
  }
  return state;
};

// A scheduled article whose publish time has passed but is still sitting in
// Scheduled: "missed" when it can't publish (required fields missing), otherwise
// "overdue" (ready, but nobody has published it yet).
type PublishLatency = "missed" | "overdue" | null;

const publishLatency = (
  article: WorkflowArticle,
  now: number,
): PublishLatency => {
  if (article.status !== SCHEDULED_SLUG || !article.scheduledPublishAt) {
    return null;
  }
  if (new Date(article.scheduledPublishAt).getTime() >= now) {
    return null;
  }
  return article.hasRequiredFields ? "overdue" : "missed";
};

type KanbanCardProps = {
  article: WorkflowArticle;
  isMoving: boolean;
  draggable: boolean;
  // The generic "Article" row mixes sections, so cards there surface their
  // section name; dedicated section rows already label it via the row header.
  showSectionLabel: boolean;
  now: number;
  onDragStart: (article: WorkflowArticle) => void;
  onDragEnd: () => void;
  onOpen: (article: WorkflowArticle) => void;
};

const KanbanCard = ({
  article,
  isMoving,
  draggable,
  showSectionLabel,
  now,
  onDragStart,
  onDragEnd,
  onOpen,
}: KanbanCardProps) => {
  const latency = publishLatency(article, now);
  return (
    <Card
      padding={3}
      radius={2}
      shadow={1}
      tone={isMoving ? "transparent" : "default"}
      draggable={draggable && !isMoving}
      onDragStart={() => onDragStart(article)}
      onDragEnd={onDragEnd}
      onDoubleClick={() => onOpen(article)}
      title="Double-click to open"
      style={{
        cursor: draggable ? (isMoving ? "progress" : "grab") : "pointer",
        opacity: isMoving ? 0.6 : 1,
      }}
    >
      <Flex align="center" gap={2}>
        <Stack flex={1} space={2}>
          <Text size={1} weight="medium" textOverflow="ellipsis">
            {article.title ?? "Untitled article"}
          </Text>
          {showSectionLabel && article.sectionTitle ? (
            <Box>
              <Badge tone="default" fontSize={0} mode="outline">
                {article.sectionTitle}
              </Badge>
            </Box>
          ) : null}
          <Flex align="center" gap={2}>
            <span
              title={
                article.hasRequiredFields
                  ? "All required fields present"
                  : "Required fields missing"
              }
              aria-label={
                article.hasRequiredFields
                  ? "All required fields present"
                  : "Required fields missing"
              }
              style={{
                backgroundColor: article.hasRequiredFields
                  ? REQUIRED_FIELDS_OK_COLOR
                  : REQUIRED_FIELDS_MISSING_COLOR,
                borderRadius: "50%",
                display: "inline-block",
                flex: "none",
                height: 8,
                width: 8,
              }}
            />
            {article.author ? (
              <Text size={0} muted textOverflow="ellipsis">
                {article.author}
              </Text>
            ) : null}
          </Flex>
          {article.scheduledPublishAt ? (
            <Flex align="center" gap={2}>
              <Text size={0} muted={latency === null}>
                Publish {new Date(article.scheduledPublishAt).toLocaleString()}
              </Text>
              {latency === "missed" ? (
                <Badge
                  tone="critical"
                  fontSize={0}
                  style={INDICATOR_BADGE_STYLE}
                >
                  Missing fields
                </Badge>
              ) : latency === "overdue" ? (
                <Badge
                  tone="caution"
                  fontSize={0}
                  style={INDICATOR_BADGE_STYLE}
                >
                  Overdue
                </Badge>
              ) : null}
            </Flex>
          ) : null}
        </Stack>
        {isMoving ? <Spinner size={0} /> : null}
      </Flex>
    </Card>
  );
};

const COLUMN_WIDTH = 240;
const ROW_LABEL_WIDTH = 150;

const laneCardsDraggable = (lane: Lane): boolean =>
  lane.kind === "status" || lane.kind === "offRamp";

// Proof is the only stage scoped to a section: a dedicated section row whose
// section doesn't require Proof can never hold cards in that column, so the cell
// is rendered blank rather than as an empty drop slot. The generic "Article" row
// mixes sections, so Proof stays applicable there.
const isLaneInapplicableForRow = (lane: Lane, section: SectionRow): boolean =>
  lane.slug === PROOF_SLUG &&
  section.id !== GENERIC_SECTION_ROW &&
  !section.requiresProof;

// Cards live in stage columns; sections are rows. Grouping is client-side so the
// per-lane queries and pagination are unchanged — only the layout is by section.
// A card lands in its section's row when that section has its own row; otherwise
// it (and section-less cards) fall into the generic "Article" row. Cards in an
// excluded section (e.g. Books) are dropped from the board entirely.
const groupItemsByRow = (
  items: WorkflowArticle[],
  ownRowIds: ReadonlySet<string>,
  excludedSectionIds: ReadonlySet<string>,
): Map<string, WorkflowArticle[]> => {
  const grouped = new Map<string, WorkflowArticle[]>();
  for (const item of items) {
    const { sectionId } = item;
    if (sectionId && excludedSectionIds.has(sectionId)) {
      continue;
    }
    const key =
      sectionId && ownRowIds.has(sectionId) ? sectionId : GENERIC_SECTION_ROW;
    const bucket = grouped.get(key);
    if (bucket) {
      bucket.push(item);
    } else {
      grouped.set(key, [item]);
    }
  }
  return grouped;
};

type KanbanColumnHeaderProps = {
  lane: Lane;
  total: number;
};

const KanbanColumnHeader = ({ lane, total }: KanbanColumnHeaderProps) => (
  <Flex align="center" gap={2} padding={2}>
    <span
      aria-hidden="true"
      style={{
        backgroundColor: lane.color ?? "#8b8b8b",
        borderRadius: "50%",
        display: "inline-block",
        height: 10,
        width: 10,
      }}
    />
    <Box flex={1}>
      <Text size={1} weight="semibold" textOverflow="ellipsis">
        {lane.label}
      </Text>
    </Box>
    <Badge tone="default" fontSize={0}>
      {total}
    </Badge>
  </Flex>
);

type KanbanCellProps = {
  lane: Lane;
  items: WorkflowArticle[];
  movingIds: ReadonlySet<string>;
  showSectionLabel: boolean;
  // The stage doesn't apply to this row (e.g. Proof for a non-proof section);
  // the cell renders blank and accepts no drops.
  inapplicable: boolean;
  now: number;
  isDropTarget: boolean;
  isBlocked: boolean;
  blockedReason?: string;
  onDragStart: (article: WorkflowArticle, fromSlug: string) => void;
  onDragEnd: () => void;
  onDragOverLane: (slug: string) => void;
  onDragLeaveLane: () => void;
  onDropLane: (slug: string) => void;
  onOpen: (article: WorkflowArticle) => void;
};

const KanbanCell = ({
  lane,
  items,
  movingIds,
  showSectionLabel,
  inapplicable,
  now,
  isDropTarget,
  isBlocked,
  blockedReason,
  onDragStart,
  onDragEnd,
  onDragOverLane,
  onDragLeaveLane,
  onDropLane,
  onOpen,
}: KanbanCellProps) => {
  const cardsDraggable = laneCardsDraggable(lane);
  if (inapplicable) {
    return <Box style={{ alignSelf: "stretch", minHeight: 56 }} />;
  }
  return (
    <Card
      radius={2}
      tone={isDropTarget ? "primary" : "transparent"}
      title={isBlocked ? blockedReason : undefined}
      style={{
        alignSelf: "stretch",
        minHeight: 56,
        cursor: isBlocked ? "not-allowed" : undefined,
        opacity: isBlocked ? 0.55 : 1,
      }}
      onDragOver={(event) => {
        if (isBlocked) {
          event.dataTransfer.dropEffect = "none";
          return;
        }
        event.preventDefault();
        onDragOverLane(lane.slug);
      }}
      onDragLeave={onDragLeaveLane}
      onDrop={(event) => {
        if (isBlocked) {
          return;
        }
        event.preventDefault();
        onDropLane(lane.slug);
      }}
    >
      <Stack space={2} padding={2}>
        {items.map((article) => (
          <KanbanCard
            key={article._id}
            article={article}
            isMoving={movingIds.has(article._id)}
            draggable={cardsDraggable}
            showSectionLabel={showSectionLabel}
            now={now}
            onDragStart={(dragged) => onDragStart(dragged, lane.slug)}
            onDragEnd={onDragEnd}
            onOpen={onOpen}
          />
        ))}
        {items.length === 0 && isDropTarget ? (
          <Card padding={3} radius={2} tone="transparent" border>
            <Text size={1} muted align="center">
              Drop here
            </Text>
          </Card>
        ) : null}
      </Stack>
    </Card>
  );
};

type PublishDialogProps = {
  article: WorkflowArticle;
  busy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

const PublishDialog = ({
  article,
  busy,
  onConfirm,
  onCancel,
}: PublishDialogProps) => (
  <Dialog
    id="workflow-publish-dialog"
    header="Publish now"
    width={1}
    onClose={busy ? undefined : onCancel}
    footer={
      <Flex justify="flex-end" gap={2} padding={3}>
        <Button mode="bleed" text="Cancel" disabled={busy} onClick={onCancel} />
        <Button
          tone="primary"
          text={busy ? "Publishing…" : "Publish now"}
          disabled={busy}
          onClick={onConfirm}
        />
      </Flex>
    }
  >
    <Box padding={4}>
      <Text size={1}>
        Publish &ldquo;{article.title ?? "this article"}&rdquo; immediately?
      </Text>
    </Box>
  </Dialog>
);

export function WorkflowKanbanBoard() {
  const client = useClient({ apiVersion: SANITY_API_VERSION });
  const currentUser = useCurrentUser();
  const workspace = useWorkspace();
  const toast = useToast();
  const router = useRouter();
  const {
    aclData,
    projectUsers,
    loaded: usersLoaded,
  } = useWorkflowProjectUsers(client);
  const [state, dispatch] = useReducer(boardReducer, { phase: "loading" });
  const draggedRef = useRef<{
    article: WorkflowArticle;
    fromSlug: string;
  } | null>(null);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [dragOverSlug, setDragOverSlug] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(
    null,
  );
  const [actionBusy, setActionBusy] = useState(false);
  // Drives time-based card state (a scheduled card slipping past its publish
  // time) so it updates while the board sits open, without a data reload.
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), NOW_TICK_MS);
    return () => clearInterval(interval);
  }, []);

  const clients = useMemo<PerspectiveClients>(
    () => ({
      raw: client.withConfig({ perspective: "raw", useCdn: false }),
      published: client.withConfig({ perspective: "published", useCdn: false }),
    }),
    [client],
  );

  const load = useCallback(async () => {
    try {
      const definition = await fetchWorkflowDefinition(
        client,
        WORKFLOW_DOCUMENT_TYPE,
      );
      if (!definition) {
        dispatch({
          type: "failed",
          message: `No workflow.definition document exists for "${WORKFLOW_DOCUMENT_TYPE}". Create one to define the board's stages.`,
        });
        return;
      }
      const lanes = buildLanes(definition);
      const sectionConfigs = await fetchSectionConfigs(client);
      const sections: SectionRow[] = sectionConfigs
        .filter(
          (section) =>
            section.hasOwnBoardRow &&
            !EXCLUDED_SECTION_TITLES.has(section.title),
        )
        .map((section) => ({
          id: section.id,
          title: section.title,
          requiresProof: section.requiresProof,
        }));
      const excludedSectionIds = new Set(
        sectionConfigs
          .filter((section) => EXCLUDED_SECTION_TITLES.has(section.title))
          .map((section) => section.id),
      );
      const pages = await Promise.all(
        lanes.map((lane) =>
          fetchLanePage(buildLaneQuery(lane, clients), 0, PAGE_SIZE),
        ),
      );
      const laneData: Record<string, LaneData> = {};
      lanes.forEach((lane, index) => {
        laneData[lane.slug] = {
          items: pages[index].items,
          total: pages[index].total,
          loadingMore: false,
        };
      });
      dispatch({
        type: "loaded",
        definition,
        laneData,
        sections,
        excludedSectionIds,
      });
    } catch (error) {
      dispatch({
        type: "failed",
        message:
          error instanceof Error
            ? error.message
            : "Failed to load the workflow board.",
      });
    }
  }, [client, clients]);

  useEffect(() => {
    void load();
  }, [load]);

  // Keep the board fresh when teammates move cards or edit articles elsewhere.
  // Debounced so a burst of mutations (including our own optimistic writes)
  // collapses into a single reload.
  useEffect(() => {
    const subscription = clients.raw
      .listen(
        `*[_type == $type]`,
        { type: WORKFLOW_DOCUMENT_TYPE },
        { visibility: "query", includeResult: false },
      )
      .subscribe({
        next: () => {
          if (refreshTimer.current) {
            clearTimeout(refreshTimer.current);
          }
          refreshTimer.current = setTimeout(() => {
            void load();
          }, LIVE_REFRESH_DEBOUNCE_MS);
        },
        error: () => {
          // Listener drops are non-fatal; manual actions still reload the board.
        },
      });
    return () => {
      subscription.unsubscribe();
      if (refreshTimer.current) {
        clearTimeout(refreshTimer.current);
      }
    };
  }, [clients, load]);

  const lanes = useMemo(
    () => (state.phase === "ready" ? buildLanes(state.definition) : []),
    [state],
  );

  const stageBySlug = useMemo(
    () =>
      state.phase === "ready"
        ? buildStageBySlug(state.definition)
        : new Map<string, WorkflowTransitionStage>(),
    [state],
  );

  const gateContext = useMemo<GateContext>(
    () => ({
      aclData,
      projectUsers,
      usersLoaded,
      currentUserEmail: currentUser?.email ?? null,
      currentUserSanityId: currentUser?.id ?? null,
      workflowRoles:
        state.phase === "ready" ? (state.definition.roles ?? []) : [],
    }),
    [
      aclData,
      currentUser?.email,
      currentUser?.id,
      projectUsers,
      state,
      usersLoaded,
    ],
  );

  const roleDenials = useMemo(
    () => computeRoleDenials(lanes, gateContext),
    [gateContext, lanes],
  );

  const handleDragStart = useCallback(
    (article: WorkflowArticle, fromSlug: string) => {
      draggedRef.current = { article, fromSlug };
      setIsDragging(true);
    },
    [],
  );

  const handleDragEnd = useCallback(() => {
    draggedRef.current = null;
    setIsDragging(false);
    setDragOverSlug(null);
  }, []);

  // Open the article in the Studio editor (the structure tool's "edit" intent).
  const handleOpen = useCallback(
    (article: WorkflowArticle) => {
      router.navigateIntent("edit", {
        id: article._id,
        type: WORKFLOW_DOCUMENT_TYPE,
      });
    },
    [router],
  );

  const refreshTotal = useCallback(
    async (slug: string) => {
      if (state.phase !== "ready") {
        return;
      }
      const lane = lanes.find((candidate) => candidate.slug === slug);
      if (!lane) {
        return;
      }
      const { total } = await fetchLanePage(
        buildLaneQuery(lane, clients),
        0,
        0,
      );
      dispatch({ type: "setTotals", totals: { [slug]: total } });
    },
    [clients, lanes, state],
  );

  const handleLoadMore = useCallback(
    async (slug: string) => {
      if (state.phase !== "ready") {
        return;
      }
      const lane = lanes.find((candidate) => candidate.slug === slug);
      const current = state.laneData[slug];
      if (!lane || !current || current.loadingMore) {
        return;
      }
      dispatch({ type: "setLoadingMore", slug, loading: true });
      try {
        const page = await fetchLanePage(
          buildLaneQuery(lane, clients),
          current.items.length,
          PAGE_SIZE,
        );
        dispatch({
          type: "appendPage",
          slug,
          items: page.items,
          total: page.total,
        });
      } catch (error) {
        dispatch({ type: "setLoadingMore", slug, loading: false });
        toast.push({
          status: "error",
          title: "Failed to load more.",
          description: error instanceof Error ? error.message : undefined,
        });
      }
    },
    [clients, lanes, state, toast],
  );

  // Completion gating on the stage being left, mirroring the plugin's transition.
  const checkLeaveGate = useCallback(
    async (
      sourceStage: WorkflowTransitionStage | null,
      article: WorkflowArticle,
    ): Promise<RoleGateResult> => {
      if (
        !sourceStage?.enableCompletionGating ||
        userCanOverrideGating(sourceStage, gateContext)
      ) {
        return { allowed: true };
      }
      const gating = await evaluateWorkflowStageGating({
        client,
        documentId: article.draftId,
        stage: sourceStage,
      });
      if (!gating.blocked) {
        return { allowed: true };
      }
      return {
        allowed: false,
        reason: `Complete the ${gating.requiredOpenCount} required task${
          gating.requiredOpenCount === 1 ? "" : "s"
        } in "${sourceStage.label ?? "this stage"}" before moving this document.`,
      };
    },
    [client, gateContext],
  );

  const runTransition = useCallback(
    async (article: WorkflowArticle, fromSlug: string, targetSlug: string) => {
      if (state.phase !== "ready" || !currentUser?.id) {
        return;
      }
      dispatch({ type: "moveCard", article, fromSlug, toSlug: targetSlug });
      dispatch({ type: "moving", id: article._id, moving: true });
      try {
        await performWorkflowTransition({
          client,
          documentId: article.draftId,
          documentType: WORKFLOW_DOCUMENT_TYPE,
          targetStatusSlug: targetSlug,
          currentUserId: currentUser.id,
          workflowDefinition: state.definition,
          document: {
            assignments: article.assignments,
            statuses: article.statuses,
            pendingTransitionReason: article.pendingTransitionReason,
          },
        });
        await applyScheduleForTransition(client, {
          documentId: article._id,
          title: article.title ?? "article",
          fromSlug,
          targetSlug,
          scheduledPublishAt: article.scheduledPublishAt,
        });
        toast.push({
          status: "success",
          title: `Moved "${article.title ?? "article"}".`,
        });
        await Promise.all([refreshTotal(fromSlug), refreshTotal(targetSlug)]);
      } catch (error) {
        dispatch({ type: "revertMove", article, fromSlug, toSlug: targetSlug });
        toast.push({
          status: "error",
          title: "Failed to move document.",
          description: error instanceof Error ? error.message : undefined,
        });
      } finally {
        dispatch({ type: "moving", id: article._id, moving: false });
      }
    },
    [client, currentUser?.id, refreshTotal, state, toast],
  );

  const handleDrop = useCallback(
    async (targetSlug: string) => {
      setDragOverSlug(null);
      setIsDragging(false);
      const dragged = draggedRef.current;
      draggedRef.current = null;
      if (!dragged || state.phase !== "ready") {
        return;
      }
      const { article, fromSlug } = dragged;
      if (!currentUser?.id) {
        toast.push({ status: "error", title: "Cannot move: no current user." });
        return;
      }
      const targetLane = lanes.find((lane) => lane.slug === targetSlug);
      if (!targetLane) {
        return;
      }
      if (targetSlug === article.status) {
        return;
      }
      if (targetLane.kind === "status") {
        const offPath = offPathReason(targetSlug, article);
        if (offPath) {
          toast.push({
            status: "warning",
            title: "Stage not applicable",
            description: offPath,
          });
          return;
        }
      }
      const sourceStage = article.status
        ? (stageBySlug.get(article.status) ?? null)
        : null;

      const roleGate = evaluateOffRampRoleGate(targetLane, gateContext);
      if (!roleGate.allowed) {
        toast.push({
          status: "warning",
          title: "Move not permitted",
          description: roleGate.reason,
        });
        return;
      }

      const isPublishLane = targetLane.kind === "published";
      if (isPublishLane && !sourceStage?.enablePublishing) {
        toast.push({
          status: "warning",
          title: "Not ready to publish",
          description:
            "Move this article to Ready for Final Production before publishing it.",
        });
        return;
      }

      const leaveGate = await checkLeaveGate(sourceStage, article);
      if (!leaveGate.allowed) {
        toast.push({
          status: "warning",
          title: "Required tasks incomplete",
          description: leaveGate.reason,
        });
        return;
      }

      // Validation gates both publishing and Ready for Final Production, since
      // entering Final Production schedules the publish.
      const requiresValidation =
        isPublishLane || targetSlug === FINAL_PRODUCTION_SLUG;
      if (requiresValidation) {
        const validationErrors = await fetchDocumentValidationErrors(
          client,
          workspace,
          article.draftId,
        );
        if (validationErrors.length > 0) {
          toast.push({
            status: "warning",
            title: `Resolve these before ${
              isPublishLane ? "publishing" : "moving to Final Production"
            }`,
            description: (
              <Stack space={2}>
                {validationErrors
                  .slice(0, MAX_VALIDATION_ERRORS_SHOWN)
                  .map((message) => (
                    <Text key={message} size={1}>
                      • {message}
                    </Text>
                  ))}
                {validationErrors.length > MAX_VALIDATION_ERRORS_SHOWN ? (
                  <Text size={1} muted>
                    +{validationErrors.length - MAX_VALIDATION_ERRORS_SHOWN}{" "}
                    more
                  </Text>
                ) : null}
              </Stack>
            ),
          });
          return;
        }
      }

      // Scheduled requires a planned publish date; prompt for it if missing,
      // then move. Other required fields are completed later, in Final Production.
      if (targetSlug === SCHEDULED_SLUG && !article.scheduledPublishAt) {
        setPendingAction({
          kind: "publishDate",
          article,
          fromSlug,
          toSlug: targetSlug,
        });
        return;
      }
      if (targetLane.kind === "published") {
        setPendingAction({
          kind: "publish",
          article,
          fromSlug,
          toSlug: targetSlug,
        });
        return;
      }

      await runTransition(article, fromSlug, targetSlug);
    },
    [
      checkLeaveGate,
      client,
      currentUser?.id,
      gateContext,
      lanes,
      runTransition,
      stageBySlug,
      state,
      toast,
      workspace,
    ],
  );

  const confirmPublishDate = useCallback(
    async (scheduledPublishAt: string) => {
      if (!pendingAction || pendingAction.kind !== "publishDate") {
        return;
      }
      const { article, fromSlug, toSlug } = pendingAction;
      setActionBusy(true);
      try {
        await setScheduledPublishAt(
          client,
          article.draftId,
          scheduledPublishAt,
        );
        setPendingAction(null);
        await runTransition(
          { ...article, scheduledPublishAt },
          fromSlug,
          toSlug,
        );
      } catch (error) {
        toast.push({
          status: "error",
          title: "Failed to set publish date.",
          description: error instanceof Error ? error.message : undefined,
        });
      } finally {
        setActionBusy(false);
      }
    },
    [client, pendingAction, runTransition, toast],
  );

  const confirmPublish = useCallback(async () => {
    if (!pendingAction || pendingAction.kind !== "publish") {
      return;
    }
    const { article, fromSlug, toSlug } = pendingAction;
    setActionBusy(true);
    dispatch({ type: "moveCard", article, fromSlug, toSlug });
    dispatch({ type: "moving", id: article._id, moving: true });
    try {
      await publishArticle(client, article);
      // Publishing now supersedes any pending scheduled publish for this article.
      await applyScheduleForTransition(client, {
        documentId: article._id,
        title: article.title ?? "article",
        fromSlug,
        targetSlug: toSlug,
        scheduledPublishAt: article.scheduledPublishAt,
      });
      toast.push({
        status: "success",
        title: `Published "${article.title ?? "article"}".`,
      });
      await Promise.all([refreshTotal(fromSlug), refreshTotal(toSlug)]);
      setPendingAction(null);
    } catch (error) {
      dispatch({ type: "revertMove", article, fromSlug, toSlug });
      toast.push({
        status: "error",
        title: "Failed to publish.",
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      dispatch({ type: "moving", id: article._id, moving: false });
      setActionBusy(false);
    }
  }, [client, pendingAction, refreshTotal, toast]);

  const cancelPendingAction = useCallback(() => {
    if (!actionBusy) {
      setPendingAction(null);
    }
  }, [actionBusy]);

  const totalArticles = useMemo(() => {
    if (state.phase !== "ready") {
      return 0;
    }
    return Object.values(state.laneData).reduce(
      (sum, lane) => sum + lane.total,
      0,
    );
  }, [state]);

  const ownRowIds = useMemo(
    () =>
      state.phase === "ready"
        ? new Set(state.sections.map((section) => section.id))
        : new Set<string>(),
    [state],
  );

  const groupedByLane = useMemo(() => {
    const map = new Map<string, Map<string, WorkflowArticle[]>>();
    if (state.phase === "ready") {
      for (const lane of lanes) {
        map.set(
          lane.slug,
          groupItemsByRow(
            state.laneData[lane.slug]?.items ?? [],
            ownRowIds,
            state.excludedSectionIds,
          ),
        );
      }
    }
    return map;
  }, [lanes, ownRowIds, state]);

  const displaySections = useMemo<SectionRow[]>(() => {
    if (state.phase !== "ready") {
      return [];
    }
    const hasGenericRow = lanes.some(
      (lane) =>
        (groupedByLane.get(lane.slug)?.get(GENERIC_SECTION_ROW)?.length ?? 0) >
        0,
    );
    return hasGenericRow
      ? [
          ...state.sections,
          {
            id: GENERIC_SECTION_ROW,
            title: GENERIC_SECTION_LABEL,
            requiresProof: true,
          },
        ]
      : state.sections;
  }, [groupedByLane, lanes, state]);

  if (state.phase === "loading") {
    return (
      <Flex align="center" justify="center" padding={5}>
        <Spinner muted />
      </Flex>
    );
  }

  if (state.phase === "error") {
    return (
      <Box padding={4}>
        <Card padding={4} radius={2} tone="caution">
          <Text size={1}>{state.message}</Text>
        </Card>
      </Box>
    );
  }

  return (
    <Box padding={4} style={{ height: "100%", overflow: "auto" }}>
      <Stack space={4}>
        <Text size={2} weight="semibold">
          {state.definition.stages?.length ?? 0} stages · {totalArticles}{" "}
          articles
          {usersLoaded ? "" : " · checking permissions…"}
        </Text>
        <Box style={{ overflowX: "auto" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `${ROW_LABEL_WIDTH}px repeat(${lanes.length}, ${COLUMN_WIDTH}px)`,
              gap: 8,
              alignItems: "start",
            }}
          >
            <Box />
            {lanes.map((lane) => (
              <KanbanColumnHeader
                key={`head-${lane.slug}`}
                lane={lane}
                total={state.laneData[lane.slug]?.total ?? 0}
              />
            ))}
            {displaySections.map((section) => (
              <Fragment key={`row-${section.id}`}>
                <Flex align="flex-start" padding={2}>
                  <Text size={1} weight="medium" textOverflow="ellipsis">
                    {section.title}
                  </Text>
                </Flex>
                {lanes.map((lane) => (
                  <KanbanCell
                    key={`cell-${section.id}-${lane.slug}`}
                    lane={lane}
                    items={groupedByLane.get(lane.slug)?.get(section.id) ?? []}
                    movingIds={state.movingIds}
                    showSectionLabel={section.id === GENERIC_SECTION_ROW}
                    inapplicable={isLaneInapplicableForRow(lane, section)}
                    now={now}
                    isDropTarget={dragOverSlug === lane.slug}
                    isBlocked={isDragging && roleDenials.has(lane.slug)}
                    blockedReason={roleDenials.get(lane.slug)}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    onDragOverLane={setDragOverSlug}
                    onDragLeaveLane={() => setDragOverSlug(null)}
                    onDropLane={handleDrop}
                    onOpen={handleOpen}
                  />
                ))}
              </Fragment>
            ))}
            <Box />
            {lanes.map((lane) => {
              const data = state.laneData[lane.slug];
              const remaining = data ? data.total - data.items.length : 0;
              if (remaining <= 0) {
                return <Box key={`more-${lane.slug}`} />;
              }
              return (
                <Button
                  key={`more-${lane.slug}`}
                  mode="ghost"
                  fontSize={1}
                  padding={3}
                  disabled={data?.loadingMore}
                  text={
                    data?.loadingMore
                      ? "Loading…"
                      : `Load ${Math.min(PAGE_SIZE, remaining)} more (${remaining} left)`
                  }
                  onClick={() => handleLoadMore(lane.slug)}
                />
              );
            })}
          </div>
        </Box>
      </Stack>
      {pendingAction?.kind === "publishDate" ? (
        <PublishDateDialog
          title={pendingAction.article.title ?? "article"}
          busy={actionBusy}
          onConfirm={confirmPublishDate}
          onCancel={cancelPendingAction}
        />
      ) : null}
      {pendingAction?.kind === "publish" ? (
        <PublishDialog
          article={pendingAction.article}
          busy={actionBusy}
          onConfirm={confirmPublish}
          onCancel={cancelPendingAction}
        />
      ) : null}
    </Box>
  );
}
