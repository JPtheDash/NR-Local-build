import { useCallback, useEffect, useRef } from "react";
import type { ArrayOfObjectsInputProps } from "sanity";
import { useColorSchemeValue } from "sanity";
import { useStructureTool } from "sanity/structure";

import {
  articleBodyEditorMarker,
  articleBodyEditorSanityLightMarker,
  articleBodyEditorTallMarker,
  ensureArticleBodyCopyEditorStyles,
} from "./article-body-copy-editor-styles";
import { ArticleBodyCopyEditorThemeProvider } from "./article-body-copy-editor-theme";

type ArticleBodyCopyInputProps = ArrayOfObjectsInputProps & {
  onFullScreenChange?: (next: boolean) => void;
  // Gives this editor a taller writing canvas in the Write view than the other
  // portable-text fields, which size to their content.
  tall?: boolean;
};

function findBodyCopyEditor(wrapper: HTMLElement): HTMLElement | null {
  const fieldRoot =
    wrapper.closest('[data-ui="field"]') ??
    wrapper.closest("fieldset") ??
    wrapper.parentElement;

  const withinField = fieldRoot?.querySelector('[data-testid="pt-editor"]');
  if (withinField instanceof HTMLElement) {
    return withinField;
  }

  const fullscreenEditor = document.querySelector(
    '[data-testid="pt-editor"][data-fullscreen="true"]',
  );

  return fullscreenEditor instanceof HTMLElement ? fullscreenEditor : null;
}

function markBodyCopyEditor(
  wrapper: HTMLElement,
  isSanityLight: boolean,
  isTall: boolean,
): void {
  const editor = findBodyCopyEditor(wrapper);
  if (!editor) {
    return;
  }

  editor.setAttribute(articleBodyEditorMarker, "");

  if (isSanityLight) {
    editor.setAttribute(articleBodyEditorSanityLightMarker, "true");
  } else {
    editor.removeAttribute(articleBodyEditorSanityLightMarker);
  }

  if (isTall) {
    editor.setAttribute(articleBodyEditorTallMarker, "");
  } else {
    editor.removeAttribute(articleBodyEditorTallMarker);
  }
}

function clearBodyCopyEditorMarker(): void {
  const editor = document.querySelector(
    `[${CSS.escape(articleBodyEditorMarker)}]`,
  );
  editor?.removeAttribute(articleBodyEditorMarker);
  editor?.removeAttribute(articleBodyEditorSanityLightMarker);
  editor?.removeAttribute(articleBodyEditorTallMarker);
}

export function ArticleBodyCopyPortableTextInput(
  props: ArticleBodyCopyInputProps,
) {
  const { layoutCollapsed, setLayoutCollapsed } = useStructureTool();
  const isSanityLight = useColorSchemeValue() === "light";
  const isTall = props.tall === true;
  const wrapperRef = useRef<HTMLDivElement>(null);
  const layoutCollapsedRef = useRef(layoutCollapsed);
  const layoutBeforeFullscreenRef = useRef<boolean | null>(null);

  layoutCollapsedRef.current = layoutCollapsed;

  const syncEditorMarkers = useCallback(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) {
      return;
    }

    markBodyCopyEditor(wrapper, isSanityLight, isTall);
  }, [isSanityLight, isTall]);

  useEffect(() => {
    ensureArticleBodyCopyEditorStyles();
    syncEditorMarkers();

    const observer = new MutationObserver(syncEditorMarkers);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-fullscreen"],
    });

    return () => {
      observer.disconnect();
      clearBodyCopyEditorMarker();

      if (layoutBeforeFullscreenRef.current !== null) {
        setLayoutCollapsed(layoutBeforeFullscreenRef.current);
        layoutBeforeFullscreenRef.current = null;
      }
    };
  }, [setLayoutCollapsed, syncEditorMarkers]);

  return (
    <ArticleBodyCopyEditorThemeProvider>
      <div ref={wrapperRef}>
        {props.renderDefault({
          ...props,
          onFullScreenChange: (next) => {
            if (next) {
              if (layoutBeforeFullscreenRef.current === null) {
                layoutBeforeFullscreenRef.current = layoutCollapsedRef.current;
              }

              setLayoutCollapsed(true);
            } else if (layoutBeforeFullscreenRef.current !== null) {
              setLayoutCollapsed(layoutBeforeFullscreenRef.current);
              layoutBeforeFullscreenRef.current = null;
            }

            props.onFullScreenChange?.(next);
          },
        })}
      </div>
    </ArticleBodyCopyEditorThemeProvider>
  );
}

// Wired in as the input for the primary Body Copy field so it renders a taller
// editor than the sibling portable-text fields that share the base component.
export function TallArticleBodyCopyPortableTextInput(
  props: ArrayOfObjectsInputProps,
) {
  return <ArticleBodyCopyPortableTextInput {...props} tall />;
}
