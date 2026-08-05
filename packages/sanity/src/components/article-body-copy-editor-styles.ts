export const articleBodyEditorLightBackground = "#fffbf5";

export const articleBodyEditorMarker = "data-nr-article-body-copy-editor";
export const articleBodyEditorSanityLightMarker = "data-nr-sanity-light";
// Set only on the primary bodyCopy editor so the Write view can give it a taller
// canvas than the other portable-text fields (extendedDek, whyThisMatters).
export const articleBodyEditorTallMarker =
  "data-nr-article-body-copy-editor-tall";

const styleElementId = "nr-article-body-copy-editor-styles";

export const bodyFontSizeScale = 1.125;

const editorStyles = `
[${articleBodyEditorMarker}][${articleBodyEditorSanityLightMarker}='true'] {
  background-color: ${articleBodyEditorLightBackground} !important;
}

[${articleBodyEditorMarker}][${articleBodyEditorSanityLightMarker}='true'] .pt-editable {
  background-color: ${articleBodyEditorLightBackground} !important;
}

[${articleBodyEditorMarker}][data-fullscreen='true'] .pt-editable > [data-pt-block] {
  max-width: none !important;
  width: calc(100vw - 4rem) !important;
  margin-inline: auto !important;
}

[${articleBodyEditorMarker}] [data-pt-text] {
  font-size: calc(${bodyFontSizeScale} * var(--font-size-body-md));
}

[${articleBodyEditorMarker}] [data-nr-article-body-dropcap-paragraph] {
  display: inline-block;
  width: 100%;
  line-height: var(--line-height-body-md);
}

[${articleBodyEditorMarker}] [data-nr-article-body-dropcap-paragraph]::first-letter {
  float: left;
  font-family: var(--font-family-heading);
  font-size: calc(2 * var(--line-height-body-md) * 1em);
  font-weight: var(--font-weight-heading-regular);
  letter-spacing: var(--letter-spacing-heading-2xl);
  line-height: 1;
  margin-right: 0.25rem;
}

[${articleBodyEditorMarker}] [data-nr-article-body-footnote-paragraph] {
  display: block;
  width: 100%;
  padding-top: var(--spacing-10);
  border-top: 1px solid var(--colors-border-separator-darker);
}

[${articleBodyEditorMarker}] [data-nr-article-body-footnote-paragraph] [data-pt-text] {
  color: var(--colors-text-base-secondary);
  font-size: var(--font-size-body-xs) !important;
  line-height: var(--line-height-body-xs);
  letter-spacing: var(--letter-spacing-body-xs);
}

[${articleBodyEditorMarker}] [data-nr-article-body-smallcaps-mark] {
  font-family: var(--font-family-label);
  font-size: var(--font-size-label-lg);
  font-weight: var(--font-weight-label-regular);
  line-height: var(--line-height-label-lg);
  letter-spacing: var(--letter-spacing-label-lg-all-caps);
  text-transform: uppercase;
}
`;

export function ensureArticleBodyCopyEditorStyles(): void {
  if (document.getElementById(styleElementId)) {
    return;
  }

  const style = document.createElement("style");
  style.id = styleElementId;
  style.textContent = editorStyles;
  document.head.append(style);
}
