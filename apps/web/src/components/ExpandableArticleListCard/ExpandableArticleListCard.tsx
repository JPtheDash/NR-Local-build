"use client";

import { useId, useReducer } from "react";
import type { ReactNode } from "react";

import { ArticleListCard } from "@/components/ArticleListCard/ArticleListCard";
import { ExpandableExcerpt } from "@/components/ExpandableArticleListCard/ExpandableExcerpt";
import type {
  ContentHitAuthor,
  ContentHitImage,
} from "@/lib/content-search/types";

/**
 * Kept as a prop (the server action reference serializes fine) so this
 * client component never statically imports the "use server" module and
 * its server-only dependency chain — which stories and tests can't load.
 */
export type ExpandArticleBodyAction = (
  articleId: string,
) => Promise<ReactNode | null>;

export type ExpandableArticleListCardProps = Readonly<{
  articleId: string;
  title: string;
  href: string;
  eyebrow?: string;
  /** Collapsed body-lead preview; the Expand control follows it inline. */
  excerpt?: string;
  image?: ContentHitImage;
  authors: ContentHitAuthor[];
  publishedAt?: string;
  expandAction: ExpandArticleBodyAction;
  onNavigate?: () => void;
}>;

type ExpansionState = Readonly<{
  phase: "collapsed" | "loading" | "expanded" | "failed";
  body: ReactNode | null;
}>;

type ExpansionEvent =
  | { type: "expand" }
  | { type: "loaded"; body: ReactNode }
  | { type: "failed" }
  | { type: "collapse" };

const expansionReducer = (
  state: ExpansionState,
  event: ExpansionEvent,
): ExpansionState => {
  switch (event.type) {
    case "expand":
      return state.body == null
        ? { phase: "loading", body: null }
        : { phase: "expanded", body: state.body };
    case "loaded":
      return { phase: "expanded", body: event.body };
    case "failed":
      return { phase: "failed", body: state.body };
    case "collapse":
      return { phase: "collapsed", body: state.body };
  }
};

export const ExpandableArticleListCard = ({
  articleId,
  title,
  href,
  eyebrow,
  excerpt,
  image,
  authors,
  publishedAt,
  expandAction,
  onNavigate,
}: ExpandableArticleListCardProps) => {
  const bodyId = useId();
  const [state, dispatch] = useReducer(expansionReducer, {
    phase: "collapsed",
    body: null,
  });
  const isExpanded = state.phase === "expanded";

  const loadBody = async () => {
    try {
      const body = await expandAction(articleId);
      if (body == null) {
        dispatch({ type: "failed" });
      } else {
        dispatch({ type: "loaded", body });
      }
    } catch {
      dispatch({ type: "failed" });
    }
  };

  const handleToggle = () => {
    if (state.phase === "loading") {
      return;
    }
    if (isExpanded) {
      dispatch({ type: "collapse" });
      return;
    }
    dispatch({ type: "expand" });
    if (state.body == null) {
      void loadBody();
    }
  };

  return (
    <ArticleListCard
      articleId={articleId}
      title={title}
      href={href}
      eyebrow={eyebrow}
      image={image}
      authors={authors}
      publishedAt={publishedAt}
      onNavigate={onNavigate}
      dekSlot={
        <ExpandableExcerpt
          bodyId={bodyId}
          excerpt={excerpt}
          onToggle={handleToggle}
          phase={state.phase}
        />
      }
      bodySlot={
        // Always mounted so the toggle's aria-controls reference resolves.
        <div
          className="flex flex-col items-start gap-4"
          data-testid="expandable-article-body"
          hidden={!isExpanded}
          id={bodyId}
        >
          {isExpanded ? state.body : null}
        </div>
      }
    />
  );
};

ExpandableArticleListCard.displayName = "ExpandableArticleListCard";
