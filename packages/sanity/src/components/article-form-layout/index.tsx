import { Button, Flex, Stack, Text, useToast } from "@sanity/ui";
import { useEffect } from "react";
import { ObjectInputMember, useEditState } from "sanity";
import type { InputProps, ObjectInputProps } from "sanity";
import { useDocumentPane } from "sanity/structure";

import {
  articleBodyEditorMarker,
  articleBodyEditorTallMarker,
} from "../article-body-copy-editor-styles";
import { ArticleWorkflowControls } from "../article-workflow-document-input";
import {
  selectMainColumnMembers,
  selectRailMembers,
} from "../../lib/article/write-view";

const wrapperClassName = "nr-article-form-layout";

// Set on <body> while the Write view is active so the pane rules below (which
// target the structure panes — ancestors of this form) only apply while writing,
// not in the Editor view that shares the same document pane.
const activeBodyMarker = "data-nr-write-view-active";

const writeViewStyles = `
  /* Hide the article-list pane and let the document pane fill the width the
     curated two-column Write layout needs; keep only the left structure nav. */
  body[${activeBodyMarker}] [data-ui="PaneLayout"] > [data-testid="pane"] {
    display: none !important;
  }

  body[${activeBodyMarker}] [data-ui="PaneLayout"] > [data-testid="structure-tool-list-pane"] {
    flex: 0 0 200px !important;
    min-width: 200px !important;
    max-width: 200px !important;
    width: 200px !important;
  }

  body[${activeBodyMarker}] [data-ui="PaneLayout"] > [data-testid="document-pane"],
  body[${activeBodyMarker}] [data-ui="PaneLayout"] > *:has([data-testid="document-pane"]) {
    flex: 1 1 auto !important;
    min-width: 0 !important;
    width: auto !important;
  }

  /* Sanity caps the document form at a readable max-width and centers it; the
     Write layout manages its own column widths, so let it fill the pane. */
  body[${activeBodyMarker}] [data-testid="document-panel-scroller"] *:has(> .${wrapperClassName}),
  body[${activeBodyMarker}] [data-testid="document-panel-scroller"] *:has(.${wrapperClassName}) {
    max-width: none !important;
    padding-block-start: 0 !important;
  }

  body[${activeBodyMarker}] form > :has(~ .${wrapperClassName}) {
      display: none;
  }

  .${wrapperClassName}-layout {
    align-items: flex-start;
  }

  .${wrapperClassName}-column {
    flex: 1;
    min-width: 0;
  }

  .${wrapperClassName}-rail {
    flex: 0 0 292px;
    position: sticky;
    top: 0;
  }

  .${wrapperClassName}-column [${articleBodyEditorMarker}] .pt-editable,
  .${wrapperClassName}-column [${articleBodyEditorMarker}] .pt-editable > [data-pt-block] {
    max-width: none !important;
  }

  /* Let the PTE editor grow with content instead of using its built-in fixed
     height — the page scroller (outside the form) becomes the single scrollable
     ancestor for both the editor content and the sticky toolbar. */
  .${wrapperClassName}-column [${articleBodyEditorMarker}]:not([data-fullscreen="true"]) {
    height: auto !important;
    max-height: none !important;
    overflow: visible !important;
    resize: none !important;
  }

  .${wrapperClassName}-column [${articleBodyEditorMarker}]:not([data-fullscreen="true"]) [data-testid="scroll-container"] {
    height: auto !important;
    overflow: visible !important;
  }

  /* Give the primary body copy editor a tall writing canvas so it stands apart
     from the shorter portable-text fields (extendedDek, whyThisMatters), which
     size to their content. */
  .${wrapperClassName}-column [${articleBodyEditorTallMarker}]:not([data-fullscreen="true"]) .pt-editable {
    min-height: 400px !important;
  }

  /* The toolbar must be sticky relative to the page scroller; a Sanity field
     wrapper uses overflow:clip between the editor and the page scroller, which
     would capture the sticky context. Clear it on the entire ancestor chain. */
  .${wrapperClassName}-column *:has([${articleBodyEditorMarker}]) {
    overflow: visible !important;
  }

  .${wrapperClassName}-column [${articleBodyEditorMarker}]:not([data-fullscreen="true"]) [data-testid="pt-editor__toolbar-card"] {
    position: sticky !important;
    top: 0;
    z-index: 11;
  }
`;

// Sanity tool segments always appear immediately after the studio base path.
// Slicing up to the first tool segment gives us the base for other tool URLs.
const studioToolPattern = /\/(structure|presentation|vision)(\/|$)/;

function buildPresentationUrl(slug: string, pathname: string): string {
  const toolIdx = pathname.search(studioToolPattern);
  const base = toolIdx > 0 ? pathname.slice(0, toolIdx) : "";
  return `${base}/presentation?preview=${encodeURIComponent(`/article/${slug}`)}`;
}

const formatPublicationDate = (value: string): string => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

type ArticleValue = Readonly<{
  title?: string | null;
  slug?: { current?: string | null } | null;
  status?: string | null;
  section?: { _ref?: string } | null;
  isForFastTrack?: boolean | null;
  scheduledPublishAt?: string | null;
}>;

export function ArticleFormLayout(props: ObjectInputProps) {
  const { activeViewId, documentId } = useDocumentPane();
  const toast = useToast();
  const { published } = useEditState(documentId, "article");

  const allGroupName = props.groups[0]?.name;
  const selectedGroupName = props.groups.find((g) => g.selected)?.name;

  // Collapse the structure panes and mark the body so the Write layout fills the
  // document pane; restore both when leaving the Write view or unmounting.
  useEffect(() => {
    if (activeViewId !== "write") {
      return;
    }
    document.body.setAttribute(activeBodyMarker, "");
    return () => {
      document.body.removeAttribute(activeBodyMarker);
    };
  }, [activeViewId]);

  // When in the Write view, force the first (all-fields) group so that
  // members from every group — including section (associatedTaxonomy) —
  // are present in props.members for the curated two-column layout.
  useEffect(() => {
    if (activeViewId !== "write") {
      return;
    }
    if (!allGroupName || selectedGroupName === allGroupName) {
      return;
    }
    props.onFieldGroupSelect(allGroupName);
  }, [activeViewId, allGroupName, selectedGroupName, props.onFieldGroupSelect]);

  if (activeViewId !== "write") {
    return props.renderDefault(props);
  }

  const mainMembers = selectMainColumnMembers(props.members);
  const railMembers = selectRailMembers(props.members);
  const article = (props.value ?? {}) as ArticleValue;

  const slug = article.slug?.current;
  const previewUrl = slug
    ? buildPresentationUrl(slug, window.location.pathname)
    : null;
  // The Studio is served from the same origin as the frontend, so the public
  // article URL is the current origin plus the article route.
  const permalink = slug ? `${window.location.origin}/article/${slug}` : null;

  const publishedArticle = published as
    (ArticleValue & { _updatedAt?: string | null }) | null;
  const publicationDate = publishedArticle
    ? (publishedArticle.scheduledPublishAt ??
      publishedArticle._updatedAt ??
      null)
    : null;

  return (
    <div className={wrapperClassName}>
      <style>{writeViewStyles}</style>
      <Flex gap={4} className={`${wrapperClassName}-layout`}>
        <div className={`${wrapperClassName}-column flex flex-col gap-4`}>
          {mainMembers.map((member) => (
            <ObjectInputMember
              key={member.key}
              member={member}
              renderAnnotation={props.renderAnnotation}
              renderBlock={props.renderBlock}
              renderField={props.renderField}
              renderInlineBlock={props.renderInlineBlock}
              renderInput={props.renderInput}
              renderItem={props.renderItem}
              renderPreview={props.renderPreview}
            />
          ))}
        </div>
        <aside className={`${wrapperClassName}-rail pt-1`}>
          <Stack gap={4}>
            <Stack gap={3}>
              <div className="flex items-center justify-between gap-2">
                <Text size={1} weight="medium" muted>
                  Workflow
                </Text>
                <Flex gap={2}>
                  <Button
                    disabled={!permalink}
                    mode="ghost"
                    onClick={() => {
                      if (!permalink) {
                        return;
                      }
                      navigator.clipboard.writeText(permalink).then(
                        () =>
                          toast.push({
                            status: "success",
                            title: "Permalink copied to clipboard",
                          }),
                        () =>
                          toast.push({
                            status: "error",
                            title: "Could not copy the permalink",
                          }),
                      );
                    }}
                    text="Permalink"
                  />
                  <Button
                    disabled={!previewUrl}
                    mode="ghost"
                    onClick={() =>
                      previewUrl &&
                      window.open(previewUrl, "_blank", "noopener,noreferrer")
                    }
                    text="Preview"
                    tone="primary"
                  />
                </Flex>
              </div>
              {publicationDate && (
                <Text size={1} muted>
                  Published {formatPublicationDate(publicationDate)}
                </Text>
              )}
              <ArticleWorkflowControls
                documentId={documentId}
                title={article.title ?? "article"}
                status={article.status ?? null}
                sectionId={article.section?._ref ?? null}
                isForFastTrack={article.isForFastTrack ?? null}
                scheduledPublishAt={article.scheduledPublishAt ?? null}
              />
            </Stack>
            <Stack gap={3}>
              {railMembers.map((member) => (
                <ObjectInputMember
                  key={member.key}
                  member={member}
                  renderAnnotation={props.renderAnnotation}
                  renderBlock={props.renderBlock}
                  renderField={props.renderField}
                  renderInlineBlock={props.renderInlineBlock}
                  renderInput={props.renderInput}
                  renderItem={props.renderItem}
                  renderPreview={props.renderPreview}
                />
              ))}
            </Stack>
          </Stack>
        </aside>
      </Flex>
    </div>
  );
}

// Wired in as the Studio's config-level `form.components.input`, which (unlike a
// document type's own `components.input`) is invoked for the root document form.
// Gate to the article root before delegating, so the hooks in ArticleFormLayout
// only run where the custom layout applies; every other input renders normally.
export function ArticleRootInput(props: InputProps) {
  if (props.id === "root" && props.schemaType.name === "article") {
    // Gated to the article document root, so this is always an object input.
    return <ArticleFormLayout {...(props as ObjectInputProps)} />;
  }
  return props.renderDefault(props);
}
