import type { BadgeTone } from "@sanity/ui";
import {
  Badge,
  Box,
  Button,
  Card,
  Checkbox,
  Code,
  Dialog,
  Flex,
  Spinner,
  Stack,
  Text,
  useToast,
} from "@sanity/ui";
import type { ReactNode } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { SanityDocument } from "sanity";
import { useClient, useDocumentOperation } from "sanity";

import type {
  AppleNewsArticleStateResponse,
  AppleNewsPreviewJsonResponse,
  AppleNewsPublishResponse,
  AppleNewsSection,
  AppleNewsSectionsResponse,
} from "../../lib/apple-news/studio-api";
import {
  AppleNewsApiError,
  appleNewsApiFetch,
} from "../../lib/apple-news/studio-api";
import { isPlainObject } from "../../lib/apple-news/plain-object";
import { getStudioAuthToken } from "../../lib/apple-news/studio-auth";
import { SANITY_API_VERSION } from "../../lib/sanity-api-version";

const DRAFT_PREFIX = "drafts.";

const baseId = (id: string) =>
  id.startsWith(DRAFT_PREFIX) ? id.slice(DRAFT_PREFIX.length) : id;

type AppleNewsArticleFieldValue = {
  sections?: string[];
  useAutomationSections?: boolean;
  articleId?: string;
  revision?: string;
  shareUrl?: string;
  createdAt?: string;
  modifiedAt?: string;
  deletedAt?: string;
};

const readAppleNewsValue = (
  displayed: Partial<SanityDocument>,
): AppleNewsArticleFieldValue => {
  const value = displayed.appleNews;
  return isPlainObject(value) ? value : {};
};

const formatDate = (value: string): string => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

const publishStateTone = (state: string): BadgeTone => {
  switch (state) {
    case "LIVE": {
      return "positive";
    }
    case "PROCESSING":
    case "PROCESSING_UPDATE": {
      return "caution";
    }
    case "TAKEN_DOWN":
    case "FAILED_PROCESSING":
    case "FAILED_PROCESSING_UPDATE": {
      return "critical";
    }
    default: {
      return "default";
    }
  }
};

type StateFieldProps = Readonly<{
  label: string;
  children: ReactNode;
}>;

const StateField = ({ label, children }: StateFieldProps) => (
  <Flex gap={2} align="center">
    <Box style={{ width: 90, flexShrink: 0 }}>
      <Text size={1} muted>
        {label}
      </Text>
    </Box>
    <Text size={1} textOverflow="ellipsis">
      {children}
    </Text>
  </Flex>
);

type AppleNewsArticleViewProps = Readonly<{
  document: {
    displayed: Partial<SanityDocument>;
  };
  documentId: string;
}>;

export const AppleNewsArticleView = ({
  document,
  documentId,
}: AppleNewsArticleViewProps) => {
  const client = useClient({ apiVersion: SANITY_API_VERSION });
  const toast = useToast();
  const publishedId = baseId(documentId);
  const { patch } = useDocumentOperation(publishedId, "article");

  const appleNews = readAppleNewsValue(document.displayed);
  const { articleId } = appleNews;
  const selectedSections = useMemo(
    () => appleNews.sections ?? [],
    [appleNews.sections],
  );
  const useAutomationSections = appleNews.useAutomationSections ?? true;

  const token = useMemo(() => getStudioAuthToken(client), [client]);

  const [notConfigured, setNotConfigured] = useState(false);
  const [sections, setSections] = useState<AppleNewsSection[] | null>(null);
  const [sectionsError, setSectionsError] = useState<string | null>(null);
  const [publishState, setPublishState] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<"publish" | "delete" | null>(
    null,
  );
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [preview, setPreview] = useState<AppleNewsPreviewJsonResponse | null>(
    null,
  );

  useEffect(() => {
    let active = true;
    appleNewsApiFetch<AppleNewsSectionsResponse>("/sections", { token })
      .then((response) => {
        if (active) {
          setSections(response.sections);
        }
      })
      .catch((error: unknown) => {
        if (!active) {
          return;
        }
        if (
          error instanceof AppleNewsApiError &&
          error.code === "NOT_CONFIGURED"
        ) {
          setNotConfigured(true);
          return;
        }
        setSectionsError(
          error instanceof Error
            ? error.message
            : "Failed to load Apple News sections.",
        );
      });
    return () => {
      active = false;
    };
  }, [token]);

  const refreshPublishState = useCallback(async () => {
    try {
      const response = await appleNewsApiFetch<AppleNewsArticleStateResponse>(
        `/article-state?documentId=${encodeURIComponent(publishedId)}`,
        { token },
      );
      setPublishState(response.publishState);
    } catch {
      // Status refresh is best-effort; the badge just keeps its last value.
    }
  }, [publishedId, token]);

  useEffect(() => {
    if (!articleId || notConfigured) {
      return;
    }
    void refreshPublishState();
  }, [articleId, notConfigured, refreshPublishState]);

  const handlePublish = useCallback(async () => {
    setBusyAction("publish");
    try {
      await appleNewsApiFetch<AppleNewsPublishResponse>("/publish", {
        method: "POST",
        body: { documentId: publishedId },
        token,
      });
      toast.push({
        status: "success",
        title: articleId
          ? "Updated on Apple News."
          : "Published to Apple News.",
      });
      await refreshPublishState();
    } catch (error) {
      toast.push({
        status: "error",
        title: "Apple News publish failed.",
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setBusyAction(null);
    }
  }, [articleId, publishedId, refreshPublishState, toast, token]);

  const handleDelete = useCallback(async () => {
    setBusyAction("delete");
    try {
      await appleNewsApiFetch("/delete", {
        method: "POST",
        body: { documentId: publishedId },
        token,
      });
      setDeleteDialogOpen(false);
      toast.push({ status: "success", title: "Deleted from Apple News." });
      await refreshPublishState();
    } catch (error) {
      toast.push({
        status: "error",
        title: "Apple News delete failed.",
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setBusyAction(null);
    }
  }, [publishedId, refreshPublishState, toast, token]);

  const toggleSection = useCallback(
    (url: string, checked: boolean) => {
      const next = checked
        ? [...selectedSections, url]
        : selectedSections.filter((entry) => entry !== url);
      patch.execute([{ set: { "appleNews.sections": next } }]);
    },
    [patch, selectedSections],
  );

  const toggleUseAutomationSections = useCallback(
    (value: boolean) => {
      patch.execute([{ set: { "appleNews.useAutomationSections": value } }]);
    },
    [patch],
  );

  const handleGeneratePreview = useCallback(async () => {
    setPreviewLoading(true);
    try {
      const response = await appleNewsApiFetch<AppleNewsPreviewJsonResponse>(
        `/preview-json?documentId=${encodeURIComponent(publishedId)}`,
        { token },
      );
      setPreview(response);
    } catch (error) {
      toast.push({
        status: "error",
        title: "Failed to generate Apple News preview.",
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setPreviewLoading(false);
    }
  }, [publishedId, toast, token]);

  const previewJson = useMemo(
    () => (preview ? JSON.stringify(preview.document, null, 2) : null),
    [preview],
  );

  const handleCopyJson = useCallback(async () => {
    if (!previewJson) {
      return;
    }
    try {
      await navigator.clipboard.writeText(previewJson);
      toast.push({ status: "success", title: "JSON copied to clipboard." });
    } catch {
      toast.push({ status: "error", title: "Failed to copy JSON." });
    }
  }, [previewJson, toast]);

  if (notConfigured) {
    return (
      <Box padding={4}>
        <Card padding={4} radius={2} tone="primary">
          <Stack space={3}>
            <Text weight="semibold">Apple News is not configured</Text>
            <Text size={1} muted>
              The APPLE_NEWS_* environment variables (channel ID, key ID, and
              key secret) are missing on the server. Add them to enable
              publishing articles to Apple News.
            </Text>
          </Stack>
        </Card>
      </Box>
    );
  }

  const busy = busyAction !== null;

  return (
    <Box padding={4}>
      <Stack space={4}>
        <Card padding={4} radius={2} shadow={1}>
          <Stack space={4}>
            <Flex align="center" gap={2}>
              <Text weight="semibold">Apple News Status</Text>
              <Badge
                tone={publishStateTone(
                  publishState ?? (articleId ? "PROCESSING" : "NOT_PUBLISHED"),
                )}
                fontSize={1}
                padding={2}
              >
                {publishState ?? (articleId ? "Checking…" : "NOT_PUBLISHED")}
              </Badge>
            </Flex>
            {appleNews.deletedAt ? (
              <Card padding={3} radius={2} tone="caution">
                <Text size={1}>
                  This article was deleted from Apple News on{" "}
                  {formatDate(appleNews.deletedAt)}. Publishing again creates a
                  new Apple News article.
                </Text>
              </Card>
            ) : null}
            {articleId ? (
              <Stack space={3}>
                <StateField label="Article ID">{articleId}</StateField>
                {appleNews.revision ? (
                  <StateField label="Revision">{appleNews.revision}</StateField>
                ) : null}
                {appleNews.shareUrl ? (
                  <StateField label="Share URL">
                    <a
                      href={appleNews.shareUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {appleNews.shareUrl}
                    </a>
                  </StateField>
                ) : null}
                {appleNews.createdAt ? (
                  <StateField label="Created">
                    {formatDate(appleNews.createdAt)}
                  </StateField>
                ) : null}
                {appleNews.modifiedAt ? (
                  <StateField label="Modified">
                    {formatDate(appleNews.modifiedAt)}
                  </StateField>
                ) : null}
              </Stack>
            ) : (
              <Text size={1} muted>
                This article has not been published to Apple News yet.
              </Text>
            )}
            <Flex gap={2} align="center">
              <Button
                tone="primary"
                fontSize={1}
                padding={3}
                disabled={busy}
                text={
                  articleId ? "Update on Apple News" : "Publish to Apple News"
                }
                onClick={() => void handlePublish()}
              />
              {articleId ? (
                <Button
                  tone="critical"
                  mode="ghost"
                  fontSize={1}
                  padding={3}
                  disabled={busy}
                  text="Delete from Apple News"
                  onClick={() => setDeleteDialogOpen(true)}
                />
              ) : null}
              {busy ? <Spinner size={1} muted /> : null}
            </Flex>
          </Stack>
        </Card>
        <Card padding={4} radius={2} shadow={1}>
          <Stack space={4}>
            <Text weight="semibold">Sections</Text>
            <Flex as="label" align="center" gap={2}>
              <Checkbox
                checked={useAutomationSections}
                onChange={(event) =>
                  toggleUseAutomationSections(event.currentTarget.checked)
                }
              />
              <Text size={1}>Assign sections via automation rules</Text>
            </Flex>
            {sectionsError ? (
              <Card padding={3} radius={2} tone="critical">
                <Text size={1}>{sectionsError}</Text>
              </Card>
            ) : null}
            {sections === null && !sectionsError ? (
              <Flex padding={2} justify="center">
                <Spinner muted />
              </Flex>
            ) : null}
            {sections ? (
              <Stack space={3}>
                {sections.map((section) => (
                  <Flex key={section.id} as="label" align="center" gap={2}>
                    <Checkbox
                      checked={selectedSections.includes(section.url)}
                      disabled={useAutomationSections}
                      onChange={(event) =>
                        toggleSection(section.url, event.currentTarget.checked)
                      }
                    />
                    <Text size={1}>
                      {section.name}
                      {section.isDefault ? " (default)" : ""}
                    </Text>
                  </Flex>
                ))}
                {sections.length === 0 ? (
                  <Text size={1} muted>
                    The Apple News channel has no sections.
                  </Text>
                ) : null}
              </Stack>
            ) : null}
          </Stack>
        </Card>
        <Card padding={4} radius={2} shadow={1}>
          <Stack space={4}>
            <Flex align="center" justify="space-between">
              <Text weight="semibold">ANF Preview</Text>
              <Button
                mode="bleed"
                fontSize={1}
                padding={2}
                text={previewOpen ? "Hide" : "Show"}
                onClick={() => setPreviewOpen((open) => !open)}
              />
            </Flex>
            {previewOpen ? (
              <Stack space={3}>
                <Flex gap={2} align="center">
                  <Button
                    mode="ghost"
                    fontSize={1}
                    padding={3}
                    disabled={previewLoading}
                    text={previewLoading ? "Generating…" : "Generate preview"}
                    onClick={() => void handleGeneratePreview()}
                  />
                  {previewJson ? (
                    <Button
                      mode="ghost"
                      fontSize={1}
                      padding={3}
                      text="Copy JSON"
                      onClick={() => void handleCopyJson()}
                    />
                  ) : null}
                  {previewLoading ? <Spinner size={1} muted /> : null}
                </Flex>
                {previewJson ? (
                  <Card
                    padding={3}
                    radius={2}
                    tone="transparent"
                    style={{ maxHeight: 400, overflow: "auto" }}
                  >
                    <Code size={0} language="json">
                      {previewJson}
                    </Code>
                  </Card>
                ) : null}
                {preview && preview.bundles.length > 0 ? (
                  <Text size={1} muted>
                    Bundled assets:{" "}
                    {preview.bundles
                      .map((bundle) => bundle.filename)
                      .join(", ")}
                  </Text>
                ) : null}
              </Stack>
            ) : null}
          </Stack>
        </Card>
      </Stack>
      {deleteDialogOpen ? (
        <Dialog
          id="apple-news-delete-dialog"
          header="Delete from Apple News"
          width={1}
          onClose={busy ? undefined : () => setDeleteDialogOpen(false)}
          footer={
            <Flex justify="flex-end" gap={2} padding={3}>
              <Button
                mode="bleed"
                text="Cancel"
                disabled={busy}
                onClick={() => setDeleteDialogOpen(false)}
              />
              <Button
                tone="critical"
                text={busyAction === "delete" ? "Deleting…" : "Delete"}
                disabled={busy}
                onClick={() => void handleDelete()}
              />
            </Flex>
          }
        >
          <Box padding={4}>
            <Text size={1}>
              Remove this article from Apple News? Readers will no longer be
              able to view it.
            </Text>
          </Box>
        </Dialog>
      ) : null}
    </Box>
  );
};
