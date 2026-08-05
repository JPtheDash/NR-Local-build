import { useCallback, useMemo, useSyncExternalStore } from "react";
import { useBreakpointSizes } from "./use-breakpoint-sizes";
import type { Breakpoint, BreakpointSizes } from "./use-breakpoint-sizes";

const BREAKPOINT_NAMES = new Set(["sm", "md", "lg", "xl"]);

export type BreakpointCriterion = {
  min?: Breakpoint;
  max?: Breakpoint;
};

type BreakpointRange = {
  min: number;
  max: number;
};

function buildBreakpointRanges(
  sizes: BreakpointSizes,
): Record<Breakpoint, BreakpointRange> {
  return {
    sm: { min: 0, max: sizes.md },
    md: { min: sizes.md, max: sizes.lg },
    lg: { min: sizes.lg, max: sizes.xl },
    xl: { min: sizes.xl, max: Infinity },
  };
}

function criteriaToKey(
  breakpointCriteria: readonly BreakpointCriterion[],
): string {
  return breakpointCriteria
    .map((criterion) => `${criterion.min ?? ""}:${criterion.max ?? ""}`)
    .join("|");
}

function isBreakpointName(value: string): value is Breakpoint {
  return BREAKPOINT_NAMES.has(value);
}

function parseCriteriaFromKey(criteriaKey: string): BreakpointCriterion[] {
  if (!criteriaKey) {
    return [];
  }

  return criteriaKey.split("|").map((part) => {
    const [min, max] = part.split(":", 2);
    const criterion: BreakpointCriterion = {};
    if (min && isBreakpointName(min)) {
      criterion.min = min;
    }
    if (max && isBreakpointName(max)) {
      criterion.max = max;
    }
    return criterion;
  });
}

export function buildMediaQueryFromCriterion(
  criterion: BreakpointCriterion,
  ranges: Record<Breakpoint, BreakpointRange>,
): string {
  const parts: string[] = [];

  if (criterion.min) {
    parts.push(`(min-width: ${ranges[criterion.min].min}px)`);
  }

  if (criterion.max) {
    const upper = ranges[criterion.max].max;
    if (Number.isFinite(upper)) {
      parts.push(`(max-width: ${upper - 1}px)`);
    }
  }

  if (parts.length === 0) {
    return "all";
  }

  return parts.join(" and ");
}

function evaluateCriterionWithMatchMedia(
  criterion: BreakpointCriterion,
  ranges: Record<Breakpoint, BreakpointRange>,
): boolean {
  const query = buildMediaQueryFromCriterion(criterion, ranges);
  if (query === "all") {
    return true;
  }
  return window.matchMedia(query).matches;
}

export function getServerSnapshotForCriterion(
  criterion: BreakpointCriterion,
): boolean {
  return !criterion.min;
}

function evaluateCriteriaSnapshot(
  breakpointCriteria: readonly BreakpointCriterion[],
  ranges: Record<Breakpoint, BreakpointRange>,
  evaluate: (
    criterion: BreakpointCriterion,
    ranges: Record<Breakpoint, BreakpointRange>,
  ) => boolean,
): string {
  return breakpointCriteria
    .map((criterion) => (evaluate(criterion, ranges) ? "1" : "0"))
    .join("");
}

export function evaluateBreakpointCriteria(
  breakpointCriteria: readonly BreakpointCriterion[],
  sizes: BreakpointSizes,
): boolean[] {
  const ranges = buildBreakpointRanges(sizes);
  return breakpointCriteria.map((criterion) =>
    evaluateCriterionWithMatchMedia(criterion, ranges),
  );
}

function snapshotKeyToBooleans(snapshotKey: string): boolean[] {
  return [...snapshotKey].map((char) => char === "1");
}

export function useIsInBreakpoint(
  breakpointCriteria: BreakpointCriterion[],
): boolean[] {
  const sizes = useBreakpointSizes();
  const criteriaKey = criteriaToKey(breakpointCriteria);
  const parsedCriteria = useMemo(
    () => parseCriteriaFromKey(criteriaKey),
    [criteriaKey],
  );

  const ranges = useMemo(() => buildBreakpointRanges(sizes), [sizes]);

  const queries = useMemo(
    () =>
      parsedCriteria.map((criterion) =>
        buildMediaQueryFromCriterion(criterion, ranges),
      ),
    [parsedCriteria, ranges],
  );

  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const mediaQueryLists = [
        ...new Set(queries.filter((query) => query !== "all")),
      ].map((query) => window.matchMedia(query));

      for (const mq of mediaQueryLists) {
        mq.addEventListener("change", onStoreChange);
      }

      return () => {
        for (const mq of mediaQueryLists) {
          mq.removeEventListener("change", onStoreChange);
        }
      };
    },
    [queries],
  );

  const getSnapshot = useCallback(() => {
    return evaluateCriteriaSnapshot(
      parsedCriteria,
      ranges,
      evaluateCriterionWithMatchMedia,
    );
  }, [parsedCriteria, ranges]);

  const getServerSnapshot = useCallback(() => {
    return evaluateCriteriaSnapshot(parsedCriteria, ranges, (criterion) =>
      getServerSnapshotForCriterion(criterion),
    );
  }, [parsedCriteria, ranges]);

  const snapshotKey = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return snapshotKeyToBooleans(snapshotKey);
}
