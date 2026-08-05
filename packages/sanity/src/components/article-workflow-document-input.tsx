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
import { useCallback, useEffect, useMemo, useState } from "react";
import { useClient, useCurrentUser, useWorkspace } from "sanity";
import type { CurrentUser, ObjectInputProps } from "sanity";
import {
  getCachedWorkflowDefinition,
  performWorkflowTransition,
} from "@sanity-labs/workflow-kit/engine";
import type { WorkflowDefinition } from "@sanity-labs/workflow-kit/engine";

import {
  ARTICLE_STAGE_SLUGS,
  nextArticleStageSlug,
  previousArticleStageSlug,
  resolveArticleStageSlugs,
} from "../lib/workflow/article-workflow";
import type { ArticleWorkflowInput } from "../lib/workflow/article-workflow";
import {
  fetchDocumentValidationErrors,
  MAX_VALIDATION_ERRORS_SHOWN,
} from "../lib/workflow/document-validation";
import { applyScheduleForTransition } from "../lib/workflow/schedule-publishing";
import { SANITY_API_VERSION } from "../lib/sanity-api-version";
import { STUDIO_ROLES } from "../lib/studio-roles";
import { PublishDateDialog } from "./publish-date-dialog";

const WORKFLOW_DOCUMENT_TYPE = "article";
const DRAFT_PREFIX = "drafts.";

type StageMeta = { label: string; color: string | null };

const baseId = (id: string) =>
  id.startsWith(DRAFT_PREFIX) ? id.slice(DRAFT_PREFIX.length) : id;

const buildStageMeta = (
  definition: WorkflowDefinition | null,
): Map<string, StageMeta> => {
  const map = new Map<string, StageMeta>();
  for (const stage of definition?.stages ?? []) {
    if (stage.slug) {
      map.set(stage.slug, {
        label: stage.label ?? stage.slug,
        color: stage.color ?? null,
      });
    }
  }
  return map;
};

// A contributor whose only Studio role is basic-writer gets a reduced control:
// send a draft to review, and otherwise just see the current stage.
const isRestrictedToBasicWriter = (user: CurrentUser | null): boolean => {
  const roles = user?.roles ?? [];
  return (
    roles.length > 0 &&
    roles.every((role) => role.name === STUDIO_ROLES.basicWriter)
  );
};

const formatScheduledDate = (value: string): string => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

const advanceButtonLabel = (
  nextSlug: string | null,
  labelFor: (slug: string) => string,
): string => {
  switch (nextSlug) {
    case null:
      return "Published";
    case ARTICLE_STAGE_SLUGS.scheduled:
      return "Schedule";
    case ARTICLE_STAGE_SLUGS.published:
      return "Publish now";
    // Draft → "Send to Review", Proof → "Send to Proof", etc.
    default:
      return `Send to ${labelFor(nextSlug)}`;
  }
};

type ArticleDocumentValue = {
  _id?: string;
  title?: string | null;
  status?: string | null;
  section?: { _ref?: string } | null;
  isForFastTrack?: boolean | null;
  scheduledPublishAt?: string | null;
};

export type ArticleWorkflowControlsProps = {
  documentId: string;
  title: string;
  status: string | null;
  sectionId: string | null;
  isForFastTrack: boolean | null;
  scheduledPublishAt: string | null;
};

export const ArticleWorkflowControls = ({
  documentId,
  title,
  status,
  sectionId,
  isForFastTrack,
  scheduledPublishAt,
}: ArticleWorkflowControlsProps) => {
  const client = useClient({ apiVersion: SANITY_API_VERSION });
  const currentUser = useCurrentUser();
  const workspace = useWorkspace();
  const toast = useToast();
  const [definition, setDefinition] = useState<WorkflowDefinition | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dateDialogOpen, setDateDialogOpen] = useState(false);
  const [publishDialogOpen, setPublishDialogOpen] = useState(false);
  // The section drives whether Proof is on the path; resolved client-side from
  // the article's section reference (false until known, and for section-less docs).
  const [sectionRequiresProof, setSectionRequiresProof] = useState(false);

  useEffect(() => {
    let active = true;
    getCachedWorkflowDefinition(client, WORKFLOW_DOCUMENT_TYPE)
      .then((def) => {
        if (active) {
          setDefinition(def);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (active) {
          setLoaded(true);
        }
      });
    return () => {
      active = false;
    };
  }, [client]);

  useEffect(() => {
    if (!sectionId) {
      setSectionRequiresProof(false);
      return;
    }
    let active = true;
    client
      .fetch<boolean>(
        `coalesce(*[_id == $id][0].editorialWorkflow.requiresProof, false)`,
        { id: sectionId },
      )
      .then((requiresProof) => {
        if (active) {
          setSectionRequiresProof(requiresProof);
        }
      })
      .catch(() => {
        if (active) {
          setSectionRequiresProof(false);
        }
      });
    return () => {
      active = false;
    };
  }, [client, sectionId]);

  const input = useMemo<ArticleWorkflowInput>(
    () => ({ sectionRequiresProof, isForFastTrack }),
    [sectionRequiresProof, isForFastTrack],
  );
  const pathSlugs = useMemo(() => resolveArticleStageSlugs(input), [input]);
  const stageMeta = useMemo(() => buildStageMeta(definition), [definition]);

  const publishedId = baseId(documentId);
  const draftId = `${DRAFT_PREFIX}${publishedId}`;

  const labelFor = useCallback(
    (slug: string) => stageMeta.get(slug)?.label ?? slug,
    [stageMeta],
  );

  const runTransition = useCallback(
    async (targetSlug: string, publish: boolean) => {
      if (!currentUser?.id) {
        toast.push({ status: "error", title: "Cannot move: no current user." });
        return;
      }
      setBusy(true);
      try {
        // Full schema validation gates both an immediate publish and Ready for
        // Final Production (which schedules the publish), since a programmatic
        // move bypasses the Studio's own publish check.
        const requiresValidation =
          publish || targetSlug === ARTICLE_STAGE_SLUGS.finalProduction;
        if (requiresValidation) {
          const validationErrors = await fetchDocumentValidationErrors(
            client,
            workspace,
            draftId,
          );
          if (validationErrors.length > 0) {
            toast.push({
              status: "warning",
              title: publish
                ? "Cannot publish"
                : "Cannot move to Final Production",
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
        await performWorkflowTransition({
          client,
          currentUserId: currentUser.id,
          documentId: draftId,
          documentType: WORKFLOW_DOCUMENT_TYPE,
          targetStatusSlug: targetSlug,
          workflowDefinition: definition,
        });
        if (publish) {
          await client.action({
            actionType: "sanity.action.document.publish",
            draftId,
            publishedId,
          });
        }
        await applyScheduleForTransition(client, {
          documentId: publishedId,
          title,
          fromSlug: status,
          targetSlug,
          scheduledPublishAt,
        });
        toast.push({
          status: "success",
          title: `Moved to ${labelFor(targetSlug)}.`,
        });
      } catch (error) {
        toast.push({
          status: "error",
          title: "Failed to move document.",
          description: error instanceof Error ? error.message : undefined,
        });
      } finally {
        setBusy(false);
      }
    },
    [
      client,
      currentUser?.id,
      definition,
      draftId,
      labelFor,
      publishedId,
      scheduledPublishAt,
      status,
      title,
      toast,
      workspace,
    ],
  );

  // Scheduled requires a planned publish date; collect it, then advance.
  const confirmPublishDate = useCallback(
    async (value: string) => {
      setBusy(true);
      try {
        await client.patch(draftId).set({ scheduledPublishAt: value }).commit();
      } catch (error) {
        toast.push({
          status: "error",
          title: "Failed to set publish date.",
          description: error instanceof Error ? error.message : undefined,
        });
        setBusy(false);
        return;
      }
      setDateDialogOpen(false);
      await runTransition(ARTICLE_STAGE_SLUGS.scheduled, false);
    },
    [client, draftId, runTransition, toast],
  );

  // Publishing is only offered from a stage the workflow marks as publishable
  // (Ready for Final Production), mirroring the board's publish gate.
  const sourceCanPublish = useMemo(
    () =>
      Boolean(
        definition?.stages?.find((stage) => stage.slug === status)
          ?.enablePublishing,
      ),
    [definition, status],
  );

  const confirmPublish = useCallback(async () => {
    await runTransition(ARTICLE_STAGE_SLUGS.published, true);
    setPublishDialogOpen(false);
  }, [runTransition]);

  // Single entry point for every stage move (badge clicks, Advance, Send back).
  // Stage-specific prerequisites surface here: Scheduled needs a publish date,
  // publishing needs confirmation, and publishing from a non-publishable stage
  // is blocked. Schema validation runs inside runTransition.
  const handleStageClick = useCallback(
    (targetSlug: string) => {
      if (busy || targetSlug === status) {
        return;
      }
      const movingToPublished = targetSlug === ARTICLE_STAGE_SLUGS.published;
      if (movingToPublished && !sourceCanPublish) {
        toast.push({
          status: "warning",
          title: "Not ready to publish",
          description:
            "Advance to Ready for Final Production before publishing this article.",
        });
        return;
      }
      if (targetSlug === ARTICLE_STAGE_SLUGS.scheduled && !scheduledPublishAt) {
        setDateDialogOpen(true);
        return;
      }
      if (movingToPublished) {
        setPublishDialogOpen(true);
        return;
      }
      void runTransition(targetSlug, false);
    },
    [busy, runTransition, scheduledPublishAt, sourceCanPublish, status, toast],
  );

  if (!loaded) {
    return (
      <Flex padding={3} justify="center">
        <Spinner muted />
      </Flex>
    );
  }

  if (!definition) {
    return (
      <Card padding={3} radius={2} tone="caution">
        <Text size={1}>No workflow is configured for articles yet.</Text>
      </Card>
    );
  }

  if (isRestrictedToBasicWriter(currentUser)) {
    const inDraft = !status || status === ARTICLE_STAGE_SLUGS.draft;
    return (
      <Card padding={3} radius={2} shadow={1} tone="transparent">
        {inDraft ? (
          <Flex align="center" gap={2}>
            <Button
              tone="primary"
              fontSize={1}
              padding={3}
              disabled={busy}
              text="Send to Review"
              onClick={() => handleStageClick(ARTICLE_STAGE_SLUGS.review)}
            />
            {busy ? <Spinner size={1} muted /> : null}
          </Flex>
        ) : (
          <Stack space={2}>
            <Text size={1}>Current stage: {labelFor(status ?? "")}</Text>
            {scheduledPublishAt ? (
              <Text size={1} muted>
                Scheduled for {formatScheduledDate(scheduledPublishAt)}
              </Text>
            ) : null}
          </Stack>
        )}
      </Card>
    );
  }

  const nextSlug = nextArticleStageSlug(status, input);
  const prevSlug = previousArticleStageSlug(status, input);

  return (
    <Card padding={3} radius={2} shadow={1} tone="transparent">
      <Stack space={3}>
        <Flex align="center" gap={2} wrap="wrap">
          {pathSlugs.map((slug, index) => {
            const isCurrent = slug === status;
            return (
              <Flex key={slug} align="center" gap={2}>
                {index > 0 ? (
                  <Text size={1} muted aria-hidden="true">
                    →
                  </Text>
                ) : null}
                <button
                  type="button"
                  onClick={() => handleStageClick(slug)}
                  disabled={busy || isCurrent}
                  aria-current={isCurrent ? "step" : undefined}
                  title={
                    isCurrent ? "Current stage" : `Move to ${labelFor(slug)}`
                  }
                  style={{
                    background: "none",
                    border: "none",
                    borderRadius: 3,
                    padding: 0,
                    cursor: busy || isCurrent ? "default" : "pointer",
                  }}
                >
                  <Badge
                    tone={isCurrent ? "primary" : "default"}
                    fontSize={1}
                    padding={2}
                    style={{
                      cursor: busy || isCurrent ? "default" : "pointer",
                    }}
                  >
                    {labelFor(slug)}
                  </Badge>
                </button>
              </Flex>
            );
          })}
        </Flex>
        <Flex gap={2} wrap="wrap">
          <Button
            mode="ghost"
            fontSize={1}
            padding={3}
            disabled={busy || !prevSlug}
            text={prevSlug ? `Send back to ${labelFor(prevSlug)}` : "Send back"}
            onClick={() => prevSlug && handleStageClick(prevSlug)}
          />
          <Button
            tone="primary"
            fontSize={1}
            padding={3}
            disabled={busy || !nextSlug}
            text={advanceButtonLabel(nextSlug, labelFor)}
            onClick={() => nextSlug && handleStageClick(nextSlug)}
          />
          {busy ? (
            <Flex align="center">
              <Spinner size={1} muted />
            </Flex>
          ) : null}
        </Flex>
      </Stack>
      {dateDialogOpen ? (
        <PublishDateDialog
          title={title}
          busy={busy}
          onConfirm={confirmPublishDate}
          onCancel={() => setDateDialogOpen(false)}
        />
      ) : null}
      {publishDialogOpen ? (
        <Dialog
          id="article-workflow-publish-dialog"
          header="Publish now"
          width={1}
          onClose={busy ? undefined : () => setPublishDialogOpen(false)}
          footer={
            <Flex justify="flex-end" gap={2} padding={3}>
              <Button
                mode="bleed"
                text="Cancel"
                disabled={busy}
                onClick={() => setPublishDialogOpen(false)}
              />
              <Button
                tone="primary"
                text={busy ? "Publishing…" : "Publish now"}
                disabled={busy}
                onClick={() => void confirmPublish()}
              />
            </Flex>
          }
        >
          <Box padding={4}>
            <Text size={1}>Publish &ldquo;{title}&rdquo; immediately?</Text>
          </Box>
        </Dialog>
      ) : null}
    </Card>
  );
};

// Document-level input for `article` that replaces the plugin's linear status
// path with a branching one: the stages shown and the Advance/Send-back targets
// follow this document's own path (content type + urgency). Publish-gating and
// the audit trail still come from the plugin.
export function ArticleWorkflowDocumentInput(props: ObjectInputProps) {
  const value = props.value as ArticleDocumentValue | undefined;
  const documentId = value?._id ?? "";
  return (
    <Stack space={4}>
      {documentId ? (
        <Box>
          <ArticleWorkflowControls
            documentId={documentId}
            title={value?.title ?? "article"}
            status={value?.status ?? null}
            sectionId={value?.section?._ref ?? null}
            isForFastTrack={value?.isForFastTrack ?? null}
            scheduledPublishAt={value?.scheduledPublishAt ?? null}
          />
        </Box>
      ) : null}
      {props.renderDefault(props)}
    </Stack>
  );
}
